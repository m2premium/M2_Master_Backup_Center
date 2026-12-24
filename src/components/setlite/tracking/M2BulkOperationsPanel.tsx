// src/components/setlite/tracking/M2BulkOperationsPanel.tsx
import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  Layers,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  RotateCcw,
  Send,
  Shield,
  Sparkles,
  Terminal,
  Upload,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import {
  M2TrackedApplication,
  M2BulkOperationReport,
  M2BulkOperationItemResult,
} from '../../../types/m2TrackingTypes';

interface M2BulkOperationsPanelProps {
  selectedAppIds: string[];
  allApplications: M2TrackedApplication[];
  onClearSelection: () => void;
  onSelectAll: () => void;
  onSelectByFilter: (filterType: 'production' | 'online' | 'offline' | 'needs_update') => void;
  onExecuteBulkOperation: (commandType: string, payload: any) => Promise<M2BulkOperationReport>;
}

export const M2BulkOperationsPanel: React.FC<M2BulkOperationsPanelProps> = ({
  selectedAppIds,
  allApplications,
  onClearSelection,
  onSelectAll,
  onSelectByFilter,
  onExecuteBulkOperation,
}) => {
  const [showExecutionModal, setShowExecutionModal] = useState<boolean>(false);
  const [selectedCommand, setSelectedCommand] = useState<string>('HEALTH_PROBE');
  const [commandPayload, setCommandPayload] = useState<string>('');
  const [targetVersion, setTargetVersion] = useState<string>('v2.4.2-LTS-HOTFIX');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [currentProgress, setCurrentProgress] = useState<number>(0);
  const [executionReport, setExecutionReport] = useState<M2BulkOperationReport | null>(null);

  const selectedApps = allApplications.filter((app) => selectedAppIds.includes(app.id));

  const handleStartBulkExecution = async () => {
    if (selectedApps.length === 0) return;
    setIsRunning(true);
    setCurrentProgress(10);
    setExecutionReport(null);

    try {
      const payloadObj = {
        customText: commandPayload,
        targetVersion,
      };

      // Simulated stepped progress for UX clarity
      setTimeout(() => setCurrentProgress(45), 400);
      setTimeout(() => setCurrentProgress(80), 800);

      const report = await onExecuteBulkOperation(selectedCommand, payloadObj);
      setCurrentProgress(100);
      setExecutionReport(report);
    } catch (err: any) {
      console.error('Bulk execution error:', err);
    } finally {
      setIsRunning(false);
    }
  };

  if (selectedAppIds.length === 0) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-400">
          <Layers className="w-4 h-4 text-cyan-400" />
          <span>Select applications below to execute bulk commands, broadcast notifications, or mass patch versions.</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onSelectAll}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-[11px] transition-colors cursor-pointer border border-slate-700"
          >
            Select All ({allApplications.length})
          </button>
          <button
            onClick={() => onSelectByFilter('production')}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 font-mono text-[11px] transition-colors cursor-pointer border border-slate-700"
          >
            Select Prod
          </button>
          <button
            onClick={() => onSelectByFilter('online')}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 font-mono text-[11px] transition-colors cursor-pointer border border-slate-700"
          >
            Select Online
          </button>
          <button
            onClick={() => onSelectByFilter('needs_update')}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-mono text-[11px] transition-colors cursor-pointer border border-slate-700"
          >
            Select Pending Updates
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-gradient-to-r from-slate-900 via-cyan-950/40 to-slate-900 border border-cyan-500/50 rounded-xl p-3.5 shadow-xl flex flex-wrap items-center justify-between gap-3 text-xs animate-in slide-in-from-top-1 duration-200">
        <div className="flex items-center gap-3">
          <div className="px-3 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 font-mono font-bold flex items-center gap-1.5 shadow-sm">
            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>{selectedAppIds.length} Applications Selected</span>
          </div>

          <button
            onClick={onClearSelection}
            className="text-slate-400 hover:text-slate-200 text-[11px] font-mono underline cursor-pointer"
          >
            Clear Selection
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => {
              setSelectedCommand('HEALTH_PROBE');
              setShowExecutionModal(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 font-mono font-bold flex items-center gap-1.5 border border-emerald-500/30 transition-colors cursor-pointer"
          >
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span>Bulk Health Check</span>
          </button>

          <button
            onClick={() => {
              setSelectedCommand('GLOBAL_NOTIFICATION');
              setShowExecutionModal(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 font-mono font-bold flex items-center gap-1.5 border border-cyan-500/30 transition-colors cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5 text-cyan-400" />
            <span>Broadcast Notice</span>
          </button>

          <button
            onClick={() => {
              setSelectedCommand('UPDATE_VERSION');
              setShowExecutionModal(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-mono font-bold flex items-center gap-1.5 border border-amber-500/30 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-amber-400" />
            <span>Bulk Update</span>
          </button>

          <button
            onClick={() => {
              setSelectedCommand('MAINTENANCE_MODE');
              setShowExecutionModal(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 font-mono font-bold flex items-center gap-1.5 border border-indigo-500/30 transition-colors cursor-pointer"
          >
            <PauseCircle className="w-3.5 h-3.5 text-indigo-400" />
            <span>Maintenance Mode</span>
          </button>

          <button
            onClick={() => {
              setSelectedCommand('RESUME');
              setShowExecutionModal(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-mono font-bold flex items-center gap-1.5 border border-emerald-500/40 transition-colors cursor-pointer"
          >
            <PlayCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span>Resume All</span>
          </button>
        </div>
      </div>

      {/* Execution Dialog */}
      {showExecutionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-cyan-500/50 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[85vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-start justify-between pb-3 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-100">Execute Bulk Operation</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/50">
                    {selectedApps.length} Targets
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1 font-mono">
                  Father-side command dispatcher with offline queuing & individual ACK verification
                </p>
              </div>

              <button
                onClick={() => {
                  setShowExecutionModal(false);
                  setExecutionReport(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Target Applications Grid List */}
            <div className="space-y-2">
              <span className="text-[11px] font-mono font-bold text-slate-400 block uppercase">
                Selected Applications ({selectedApps.length}):
              </span>
              <div className="max-h-32 overflow-y-auto custom-scrollbar bg-slate-950 p-2.5 rounded-xl border border-slate-800 space-y-1">
                {selectedApps.map((app) => (
                  <div
                    key={app.id}
                    className="flex items-center justify-between text-xs font-mono text-slate-300 px-2 py-1 rounded bg-slate-900/60"
                  >
                    <span className="font-bold text-slate-200">
                      #{app.childRegNumber} {app.name}
                    </span>
                    <span className={`text-[10px] ${app.onlineStatus === 'ONLINE' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {app.onlineStatus} • {app.environment}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Command Form Options */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3 text-xs">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Select Command</label>
                <select
                  value={selectedCommand}
                  onChange={(e) => setSelectedCommand(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-cyan-400 focus:outline-none"
                >
                  <option value="HEALTH_PROBE">HEALTH_PROBE: Dispatch Real-time Status & Telemetry Check</option>
                  <option value="GLOBAL_NOTIFICATION">GLOBAL_NOTIFICATION: Broadcast Banner Notice</option>
                  <option value="UPDATE_VERSION">UPDATE_VERSION: Deploy Patch / Minor Release</option>
                  <option value="MAINTENANCE_MODE">MAINTENANCE_MODE: Toggle Scheduled Maintenance Window</option>
                  <option value="RESUME">RESUME: Unfreeze / Clear Lockdowns</option>
                  <option value="SYNC_TELEMETRY">SYNC_TELEMETRY: Force Orbit / RF GNSS Recalibration</option>
                </select>
              </div>

              {selectedCommand === 'GLOBAL_NOTIFICATION' && (
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Notice Message Text</label>
                  <input
                    type="text"
                    value={commandPayload}
                    onChange={(e) => setCommandPayload(e.target.value)}
                    placeholder="e.g. Critical platform optimization scheduled for 02:00 UTC."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-xs focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              )}

              {selectedCommand === 'UPDATE_VERSION' && (
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Target Patch Version</label>
                  <input
                    type="text"
                    value={targetVersion}
                    onChange={(e) => setTargetVersion(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Execution Progress Bar */}
            {isRunning && (
              <div className="space-y-1.5 animate-in fade-in duration-200">
                <div className="flex items-center justify-between text-xs font-mono text-cyan-300">
                  <span className="flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                    Executing {selectedCommand} on {selectedApps.length} targets...
                  </span>
                  <span>{currentProgress}%</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                  <div
                    className="bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 h-full transition-all duration-300"
                    style={{ width: `${currentProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Execution Report with Non-Hidden Failure Reporting */}
            {executionReport && (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 text-xs animate-in fade-in duration-200">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-cyan-400" />
                    Execution Report (Command ID: {executionReport.id})
                  </h4>
                  <div className="flex items-center gap-2 font-mono text-[10px]">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      Success: {executionReport.summary.successCount}
                    </span>
                    {executionReport.summary.offlineCount > 0 && (
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30">
                        Queued Offline: {executionReport.summary.offlineCount}
                      </span>
                    )}
                    {executionReport.summary.failureCount > 0 && (
                      <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-400 border border-rose-500/30">
                        Failures: {executionReport.summary.failureCount}
                      </span>
                    )}
                  </div>
                </div>

                <div className="max-h-48 overflow-y-auto custom-scrollbar space-y-1.5 font-mono text-[11px]">
                  {executionReport.results.map((res, i) => (
                    <div
                      key={i}
                      className={`p-2 rounded-lg border flex items-center justify-between gap-2 ${
                        res.status === 'SUCCESS'
                          ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                          : res.status === 'QUEUED_OFFLINE'
                          ? 'bg-amber-950/20 border-amber-500/30 text-amber-300'
                          : 'bg-rose-950/20 border-rose-500/30 text-rose-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {res.status === 'SUCCESS' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />}
                        {res.status === 'QUEUED_OFFLINE' && <WifiOff className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />}
                        {res.status === 'FAILED' && <AlertOctagon className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />}
                        <span className="font-bold">#{res.regNumber} {res.appName}:</span>
                        <span>{res.message}</span>
                      </div>
                      <span className="text-slate-500 text-[10px] flex-shrink-0">{res.executionMs}ms</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => {
                  setShowExecutionModal(false);
                  setExecutionReport(null);
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs cursor-pointer transition-colors"
              >
                Close
              </button>

              <button
                onClick={handleStartBulkExecution}
                disabled={isRunning}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50"
              >
                <Send className={`w-3.5 h-3.5 ${isRunning ? 'animate-spin' : ''}`} />
                <span>{isRunning ? 'Broadcasting...' : `Execute on ${selectedApps.length} Targets`}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
