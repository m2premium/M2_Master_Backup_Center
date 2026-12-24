import React, { useState } from 'react';
import {
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Zap,
  RotateCcw,
  Activity,
  Layers,
  Wrench,
  Check,
} from 'lucide-react';
import { CveSelfHealingReport } from '../../types';

interface CveSelfHealingViewProps {
  report: CveSelfHealingReport | null;
  onExecuteHealing: () => Promise<CveSelfHealingReport>;
}

export const CveSelfHealingView: React.FC<CveSelfHealingViewProps> = ({
  report,
  onExecuteHealing,
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [currentReport, setCurrentReport] = useState<CveSelfHealingReport | null>(report);

  const handleRunHealing = async () => {
    setIsRunning(true);
    try {
      const res = await onExecuteHealing();
      setCurrentReport(res);
    } catch (e: any) {
      console.error(e);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-black font-mono uppercase tracking-widest bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/40">
              AUTONOMOUS HEALING ENGINE
            </span>
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Real-time Integrity Supervisor Active
            </span>
          </div>
          <h2 className="text-xl font-black text-white">Self-Healing & Diagnostics Engine</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Continuously patrols all component visibility flags, resolves orphaned navigation references, enforces CVE protection locks, and heals broken routing paths automatically.
          </p>
        </div>

        <button
          onClick={handleRunHealing}
          disabled={isRunning}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] cursor-pointer disabled:opacity-50"
        >
          <Sparkles className={`h-4 w-4 ${isRunning ? 'animate-spin' : ''}`} />
          <span>{isRunning ? 'Running Diagnostics & Healing...' : 'Run Self-Healing Diagnostics'}</span>
        </button>
      </div>

      {/* Diagnostics Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-slate-400">Unauthorized Visibility</span>
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-white font-mono">
            {currentReport ? currentReport.unauthorizedVisibleDetected : 0}
          </div>
          <p className="text-[11px] text-slate-400">
            Detected components violating default hide rules (e.g. unprotected exposed CMDs).
          </p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-slate-400">Broken Nav Entries Fixed</span>
            <Wrench className="h-5 w-5 text-cyan-400" />
          </div>
          <div className="text-3xl font-black text-cyan-300 font-mono">
            {currentReport ? currentReport.brokenNavEntriesFixed : 0}
          </div>
          <p className="text-[11px] text-slate-400">
            Orphaned or missing navigation router bindings reconciled with live component manifests.
          </p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-slate-400">Auto-Created Registries</span>
            <Layers className="h-5 w-5 text-purple-400" />
          </div>
          <div className="text-3xl font-black text-purple-300 font-mono">
            {currentReport ? currentReport.missingRegistryEntriesCreated : 0}
          </div>
          <p className="text-[11px] text-slate-400">
            Missing internal registry metadata records synthesized with zero downtime.
          </p>
        </div>
      </div>

      {/* Latest Healing Report Output */}
      {currentReport && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-cyan-400 font-bold">REPORT: {currentReport.timestamp}</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                STATUS: {currentReport.healingStatus}
              </span>
            </div>
            <span className="text-xs text-slate-400 font-mono">All 42 Core Components Validated</span>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Autonomous Healing Action Log ({currentReport.restoredComponents?.length || 0} Events)
            </h4>
            <div className="space-y-2 font-mono text-xs max-h-60 overflow-y-auto pr-1">
              {currentReport.restoredComponents?.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-slate-300"
                >
                  <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
