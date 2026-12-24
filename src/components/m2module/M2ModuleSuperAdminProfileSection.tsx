// src/components/m2module/M2ModuleSuperAdminProfileSection.tsx
// Standard M2-MODULE Section for SUPER ADMIN -> PROFILE SETTINGS
// Displays connection status and non-sensitive Father sync metadata. Destructive operations strictly excluded.

import React, { useState, useEffect } from 'react';
import {
  Radio,
  Wifi,
  WifiOff,
  RefreshCw,
  Server,
  ShieldCheck,
  Clock,
  MapPin,
  Settings,
  ShieldAlert,
  Play,
  Layers,
  Database,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { m2ChildTrackerService } from '../../services/m2ModuleChildTrackerService';
import { M2ChildTrackerState } from '../../types/m2ModuleChildTypes';
import { M2ModuleConnectionSetupModal } from './M2ModuleConnectionSetupModal';
import { M2ModuleTestSuiteModal } from './M2ModuleTestSuiteModal';

export const M2ModuleSuperAdminProfileSection: React.FC = () => {
  const [state, setState] = useState<M2ChildTrackerState>(m2ChildTrackerService.getState());
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [showTestSuiteModal, setShowTestSuiteModal] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);

  useEffect(() => {
    const unsub = m2ChildTrackerService.subscribe((s) => setState(s));
    return unsub;
  }, []);

  const handleManualSync = async () => {
    setIsSyncing(true);
    setSyncFeedback(null);
    try {
      const success = await m2ChildTrackerService.sendTelemetryReport();
      if (success) {
        setSyncFeedback('Telemetry and status successfully synchronized with Father server.');
      } else {
        setSyncFeedback('Buffered telemetry locally (operating in offline queue mode).');
      }
    } catch {
      setSyncFeedback('Telemetry dispatch recorded in offline buffer.');
    } finally {
      setIsSyncing(false);
      setTimeout(() => setSyncFeedback(null), 4000);
    }
  };

  const isConnected = state.connectionState === 'CONNECTED';
  const isOffline = state.connectionState === 'OFFLINE_BUFFERING' || state.connectionState === 'DISCONNECTED';

  return (
    <div id="super-admin-m2-module-section" className="rounded-2xl border border-cyan-500/30 bg-slate-900/90 p-3.5 sm:p-5 space-y-4 relative overflow-hidden">
      {/* Top Background Gradient Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header with Badges & Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/40 text-cyan-300 shadow-md shadow-cyan-500/10">
            <Radio className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-slate-100 font-mono tracking-tight">
                M2-MODULE Standard Child Tracker
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono font-bold">
                {state.config.childTrackerVersion}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-bold">
                CHILD NODE
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Authoritative Father Synchronization & Automated 5-Hour Telemetry Engine
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowSetupModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono font-bold transition-all cursor-pointer active:scale-95"
            title="Configure connection URL, numeric registration sequence, and interval"
          >
            <Settings className="w-3.5 h-3.5 text-blue-400" />
            <span>Setup & Pairing</span>
          </button>

          <button
            onClick={() => setShowTestSuiteModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-mono font-bold transition-all cursor-pointer shadow-md shadow-purple-500/20 active:scale-95"
            title="Run 20-point verification test suite for M2-MODULE"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>20-Point Test Suite</span>
          </button>
        </div>
      </div>

      {/* Sync Feedback Toast */}
      {syncFeedback && (
        <div className="p-3 rounded-xl border border-cyan-500/40 bg-cyan-950/60 text-cyan-200 text-xs font-mono flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{syncFeedback}</span>
        </div>
      )}

      {/* Status & Non-Sensitive Information Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 font-mono text-xs">
        {/* 1. Connection Status */}
        <div className="p-3.5 bg-slate-950/85 rounded-xl space-y-1.5 flex flex-col justify-between">
          <div className="text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              {isConnected ? (
                <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-amber-400" />
              )}
              Connection Status
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                isConnected
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                  : 'bg-amber-950 text-amber-300 border border-amber-800/60'
              }`}
            >
              {state.connectionState}
            </span>
          </div>
          <span className="text-[10px] text-slate-500 truncate">
            {state.fatherInfo?.nodeId || 'Father Relays Active'}
          </span>
        </div>

        {/* 2. Child Registration Number */}
        <div className="p-3.5 bg-slate-950/85 rounded-xl space-y-1.5 flex flex-col justify-between">
          <div className="text-slate-400 flex items-center justify-between">
            <span>Child Registration #</span>
            <span className="text-[9px] text-emerald-400 font-bold bg-emerald-950/60 px-1.5 py-0.2 rounded border border-emerald-800/40">
              NUMBERS ONLY
            </span>
          </div>
          <div className="text-lg font-bold text-amber-300">
            #{state.config.childRegistrationNumber || '1850'}
          </div>
          <span className="text-[10px] text-slate-500 truncate">
            Pkg: {state.config.appPackageIdentity}
          </span>
        </div>

        {/* 3. Father Connection & Registration State */}
        <div className="p-3.5 bg-slate-950/85 rounded-xl space-y-1.5 flex flex-col justify-between">
          <div className="text-slate-400 flex items-center gap-1.5">
            <Server className="w-3.5 h-3.5 text-blue-400" />
            <span>Father Sync Authority</span>
          </div>
          <div className="font-bold text-slate-200 truncate" title={state.config.fatherServerUrl}>
            {state.config.fatherServerUrl.replace('http://', '').replace('https://', '')}
          </div>
          <div className="flex items-center gap-1.5 text-[10px]">
            <span className="text-slate-400">State:</span>
            <span className="text-cyan-300 font-bold">{state.registrationState}</span>
          </div>
        </div>

        {/* 4. Telemetry Schedule & Last Sync */}
        <div className="p-3.5 bg-slate-950/85 rounded-xl space-y-1.5 flex flex-col justify-between">
          <div className="text-slate-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-purple-400" />
            <span>Telemetry Schedule</span>
          </div>
          <div className="font-bold text-purple-300">
            Every {state.config.telemetryIntervalHours} Hours
          </div>
          <span className="text-[10px] text-slate-500">
            Last: {state.lastTelemetryReport ? state.lastTelemetryReport.slice(11, 19) + ' UTC' : 'Pending'}
          </span>
        </div>
      </div>

      {/* Security Architecture Notice: Destructive Commands Excluded */}
      <div className="p-3.5 bg-slate-950/75 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-slate-200 flex items-center gap-2">
              <span>Architectural Role: Passive Managed Child Module</span>
              <span className="text-[10px] text-emerald-400 bg-emerald-950/80 px-1.5 py-0.2 rounded border border-emerald-800/40">
                ZERO DESTRUCTIVE ENGINES
              </span>
            </div>
            <p className="text-slate-400 text-[11px] mt-0.5">
              M2-MODULE contains zero application deletion, freeze, replace, restore, or backup mechanisms. Only authorized UPDATE and UPGRADE commands are processed via approved Father sync channels.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] text-slate-500">Offline Buffer:</span>
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300 font-bold text-[10px]">
            {(state?.offlineQueue?.length || 0)} queued
          </span>
        </div>
      </div>

      {/* Modals */}
      {showSetupModal && (
        <M2ModuleConnectionSetupModal
          state={state}
          onClose={() => setShowSetupModal(false)}
        />
      )}

      {showTestSuiteModal && (
        <M2ModuleTestSuiteModal
          state={state}
          onClose={() => setShowTestSuiteModal(false)}
        />
      )}
    </div>
  );
};
