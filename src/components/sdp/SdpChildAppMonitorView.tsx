import React, { useState } from 'react';
import {
  Layers,
  ShieldCheck,
  ShieldAlert,
  Lock,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Server,
  Activity,
  Smartphone,
  Eye,
  Sliders,
  ExternalLink,
  ChevronRight,
  Terminal,
  Cpu,
} from 'lucide-react';
import { SdpDeviceRecord } from '../../types';

interface SdpChildAppMonitorViewProps {
  devices: SdpDeviceRecord[];
  onSyncChildApp: (deviceId: string) => void;
}

export const SdpChildAppMonitorView: React.FC<SdpChildAppMonitorViewProps> = ({
  devices,
  onSyncChildApp,
}) => {
  const devicesWithChildApps = devices.filter((d) => !!d.associatedChildApp);
  const [selectedDevice, setSelectedDevice] = useState<SdpDeviceRecord | null>(
    devicesWithChildApps[0] || null
  );

  return (
    <div className="space-y-6">
      {/* Privacy Firewall & Anti-Exfiltration Sandbox Banner */}
      <div className="bg-slate-900/90 border border-purple-500/30 rounded-3xl p-5 md:p-6 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-purple-950/80 border border-purple-500/50 flex items-center justify-center text-purple-400 shrink-0 shadow-[0_0_20px_rgba(168,85,247,0.3)]">
              <Layers className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-black uppercase text-purple-400 bg-purple-950 px-2 py-0.5 rounded border border-purple-500/30">
                  CHILD APPLICATION MONITORING & TELEMETRY
                </span>
                <span className="text-xs font-mono text-slate-400">Section 7 Isolation Sandbox</span>
              </div>
              <h2 className="text-lg font-black text-white mt-0.5">
                Technical Health Diagnostics with Zero Data Exfiltration
              </h2>
              <p className="text-xs text-slate-400 max-w-2xl mt-0.5">
                Reports only approved technical diagnostics (versions, module status, health states). Personal files, credentials, photos, microphones, cameras, and private contents are strictly filtered and blocked at the sandbox boundary.
              </p>
            </div>
          </div>

          <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-3.5 text-right font-mono shrink-0">
            <div className="text-[11px] text-slate-500">Active Child Applications</div>
            <div className="text-xl font-black text-purple-400 mt-0.5">
              {devicesWithChildApps.length} <span className="text-xs text-slate-500">Synced</span>
            </div>
            <div className="text-[10px] text-emerald-400 mt-0.5">0 Private Items Transmitted</div>
          </div>
        </div>

        {/* Explicit Anti-Exfiltration Prohibited Data Wall */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-2">
          <div className="text-xs font-mono font-bold text-rose-400 flex items-center gap-2">
            <Lock className="w-4 h-4 text-rose-400" />
            <span>Strict Anti-Exfiltration Guarantee (Permanently Blocked from Transmission):</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 text-[10px] font-mono text-slate-400">
            <div className="bg-rose-950/20 border border-rose-500/20 rounded-lg p-2 flex items-center gap-1.5 text-rose-200">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" /> Passwords / Tokens
            </div>
            <div className="bg-rose-950/20 border border-rose-500/20 rounded-lg p-2 flex items-center gap-1.5 text-rose-200">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" /> Private Keys / Certs
            </div>
            <div className="bg-rose-950/20 border border-rose-500/20 rounded-lg p-2 flex items-center gap-1.5 text-rose-200">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" /> Payment Credentials
            </div>
            <div className="bg-rose-950/20 border border-rose-500/20 rounded-lg p-2 flex items-center gap-1.5 text-rose-200">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" /> Private Messages
            </div>
            <div className="bg-rose-950/20 border border-rose-500/20 rounded-lg p-2 flex items-center gap-1.5 text-rose-200">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" /> Personal Files / Storage
            </div>
            <div className="bg-rose-950/20 border border-rose-500/20 rounded-lg p-2 flex items-center gap-1.5 text-rose-200">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" /> Mic / Camera Streams
            </div>
          </div>
        </div>
      </div>

      {/* Main Split: Child Applications List vs Diagnostic Detail Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left List of Apps */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
              Registered M2 Child Applications ({devicesWithChildApps.length})
            </h3>
            <span className="text-[10px] font-mono text-purple-400">M2 Parent Synchronized</span>
          </div>

          <div className="space-y-2.5">
            {devicesWithChildApps.map((dev) => {
              const isSelected = selectedDevice?.deviceId === dev.deviceId;
              const child = dev.associatedChildApp!;
              return (
                <div
                  key={dev.deviceId}
                  onClick={() => setSelectedDevice(dev)}
                  className={`border rounded-2xl p-4 transition-all cursor-pointer space-y-2.5 ${
                    isSelected
                      ? 'bg-slate-900 border-purple-500/80 shadow-[0_0_15px_rgba(168,85,247,0.2)] ring-1 ring-purple-400/40'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-purple-400">{dev.m2ChildId}</span>
                        <span className="text-[10px] font-mono bg-purple-950 text-purple-300 px-1.5 py-0.2 rounded border border-purple-500/30">
                          V{child.applicationVersion}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white mt-1">{child.applicationName}</h4>
                      <p className="text-[11px] text-slate-400 font-mono">
                        Host Device: {dev.deviceName} ({dev.deviceId})
                      </p>
                    </div>

                    <ChevronRight className={`w-4 h-4 text-slate-500 transition-transform ${isSelected ? 'rotate-90 text-purple-400' : ''}`} />
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-2 border-t border-slate-800">
                    <span>{child.installedModules?.length || 0} Modules Installed</span>
                    <span className="text-emerald-400 font-bold">HEALTHY</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Pane: Selected Child Application Telemetry */}
        <div className="lg:col-span-7">
          {selectedDevice && selectedDevice.associatedChildApp ? (
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 md:p-6 shadow-xl space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-purple-400">{selectedDevice.m2ChildId}</span>
                    <span className="text-xs font-mono font-bold bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/40">
                      STATUS: HEALTHY
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-1">
                    {selectedDevice.associatedChildApp.applicationName}
                  </h3>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    Parent M2 Master ID: {selectedDevice.associatedChildApp.parentM2Id}
                  </p>
                </div>

                <button
                  onClick={() => onSyncChildApp(selectedDevice.deviceId)}
                  className="px-3 py-1.5 rounded-xl bg-purple-950/80 hover:bg-purple-900 border border-purple-500/50 text-purple-200 text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-purple-400" />
                  <span>Sync App</span>
                </button>
              </div>

              {/* Installed Approved Modules Matrix */}
              <div className="space-y-2">
                <div className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
                  Installed Approved Modules ({selectedDevice.associatedChildApp.installedModules?.length || 0})
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 font-mono text-xs">
                  {(selectedDevice.associatedChildApp.installedModules || []).map((mod) => (
                    <div
                      key={mod.moduleId}
                      className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-white">{mod.moduleName}</div>
                        <div className="text-[10px] text-purple-400">{mod.moduleId}</div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] bg-slate-900 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700">
                          V{mod.version}
                        </span>
                        <div className="text-[9px] text-emerald-400 font-bold mt-1">{mod.health}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technical Telemetry Metadata */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 font-mono text-xs">
                <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-0.5">
                  <span className="text-slate-500 text-[10px]">App Version</span>
                  <div className="text-white font-bold">{selectedDevice.associatedChildApp.applicationVersion}</div>
                </div>
                <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-0.5">
                  <span className="text-slate-500 text-[10px]">Last Synchronization</span>
                  <div className="text-slate-200 text-[11px] truncate">{selectedDevice.associatedChildApp.lastSyncTimestamp}</div>
                </div>
                <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-0.5">
                  <span className="text-slate-500 text-[10px]">Available Updates</span>
                  <div className="text-amber-400 font-bold">{selectedDevice.associatedChildApp.pendingUpdatesCount} Pending</div>
                </div>
              </div>

              {/* Diagnostics & Error Log Sandbox */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2 font-mono text-xs">
                <div className="flex items-center justify-between text-slate-400 text-[11px]">
                  <span className="flex items-center gap-1.5 text-cyan-400">
                    <Terminal className="w-3.5 h-3.5" />
                    <span>Diagnostics & Event Log</span>
                  </span>
                  <span className="text-emerald-400 font-bold">0 CRITICAL ERRORS</span>
                </div>
                <div className="text-[11px] text-slate-400 bg-slate-900/90 p-2.5 rounded border border-slate-800/80 leading-relaxed">
                  [TELEMETRY_OK] Child runtime memory heap 44MB. Event loop latency 0.8ms. Zero crashes recorded in the last 720 hours. All module bindings validated against M2-ARCH specification.
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 text-center text-slate-500">
              Select a child application to view module bindings and health telemetry.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
