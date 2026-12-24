import React, { useState } from 'react';
import {
  Radio,
  Activity,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Wifi,
  Cpu,
  Layers,
  MapPin,
  RefreshCw,
  Server,
  Zap,
  Globe,
  Sliders,
  Shield,
} from 'lucide-react';
import { SdpDeviceRecord } from '../../types';

interface SdpDevicePresenceEngineViewProps {
  devices: SdpDeviceRecord[];
  onTriggerHeartbeatCheck: (deviceId?: string) => void;
  isPolling?: boolean;
}

export const SdpDevicePresenceEngineView: React.FC<SdpDevicePresenceEngineViewProps> = ({
  devices,
  onTriggerHeartbeatCheck,
  isPolling = false,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | 'ONLINE' | 'OFFLINE'>('ALL');

  const filtered = devices.filter((d) => {
    if (selectedCategory === 'ONLINE') return d.isDeviceOnline;
    if (selectedCategory === 'OFFLINE') return !d.isDeviceOnline;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* 3-Tier Presence Architecture Distinction Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 md:p-6 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-cyan-950/80 border border-cyan-500/50 flex items-center justify-center text-cyan-400 shrink-0 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
              <Radio className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-black uppercase text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-500/30">
                  3-TIER PRESENCE DISCRIMINATOR
                </span>
                <span className="text-xs font-mono text-slate-400">Section 6 Architecture</span>
              </div>
              <h2 className="text-lg font-black text-white mt-0.5">
                Hardware Device Online vs Application Online vs Location Available
              </h2>
              <p className="text-xs text-slate-400 max-w-2xl mt-0.5">
                The presence engine explicitly distinguishes between low-level hardware IP reachability, M2 Child application process state, and opt-in GIS lock.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onTriggerHeartbeatCheck()}
              disabled={isPolling}
              className="px-3.5 py-2 rounded-xl bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isPolling ? 'animate-spin' : ''}`} />
              <span>{isPolling ? 'Broadcasting...' : 'Broadcast Ping'}</span>
            </button>
          </div>
        </div>

        {/* 3-Tier Legend & Matrix Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-slate-800">
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                TIER 1: DEVICE ONLINE
              </span>
              <span className="text-xs font-mono text-white font-bold">
                {devices.filter((d) => d.isDeviceOnline).length} / {devices.length}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Physical hardware responds to network keepalive/mTLS probe. Hardware is active and has network connectivity.
            </p>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-purple-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-purple-400" />
                TIER 2: APPLICATION ONLINE
              </span>
              <span className="text-xs font-mono text-white font-bold">
                {devices.filter((d) => d.isApplicationOnline).length} / {devices.length}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              M2 Child App process is active in foreground/background and responding to parent synchronization heartbeats.
            </p>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-indigo-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-400" />
                TIER 3: LOCATION AVAILABLE
              </span>
              <span className="text-xs font-mono text-white font-bold">
                {devices.filter((d) => d.isLocationAvailable).length} / {devices.length}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Active GPS lock granted with explicit user consent. If permission is denied or paused, this remains strictly false.
            </p>
          </div>
        </div>
      </div>

      {/* Real-Time Presence Telemetry Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="text-xs font-mono font-bold text-white uppercase tracking-wider">
            Presence Telemetry Ledger ({filtered.length} Nodes)
          </div>

          <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl p-1 text-[11px] font-mono">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                selectedCategory === 'ALL' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              All Nodes
            </button>
            <button
              onClick={() => setSelectedCategory('ONLINE')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                selectedCategory === 'ONLINE' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Online Only
            </button>
            <button
              onClick={() => setSelectedCategory('OFFLINE')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                selectedCategory === 'OFFLINE' ? 'bg-slate-700 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Offline Only
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 text-[11px]">
              <tr>
                <th className="py-3 px-4">Device Node</th>
                <th className="py-3 px-3 text-center">Tier 1: Device</th>
                <th className="py-3 px-3 text-center">Tier 2: App</th>
                <th className="py-3 px-3 text-center">Tier 3: GPS</th>
                <th className="py-3 px-3">IP & Network</th>
                <th className="py-3 px-3">Battery & Load</th>
                <th className="py-3 px-3">Last Heartbeat</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.map((dev) => (
                <tr key={dev.deviceId} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 shrink-0" />
                      <div>
                        <div className="font-bold text-white text-xs">{dev.deviceName}</div>
                        <div className="text-[10px] text-cyan-400">{dev.deviceId}</div>
                      </div>
                    </div>
                  </td>

                  {/* Tier 1 Badge */}
                  <td className="py-3.5 px-3 text-center">
                    {dev.isDeviceOnline ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                        ONLINE
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400">
                        OFFLINE
                      </span>
                    )}
                  </td>

                  {/* Tier 2 Badge */}
                  <td className="py-3.5 px-3 text-center">
                    {dev.isApplicationOnline ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-950 text-purple-300 border border-purple-500/40">
                        RUNNING
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-500">
                        STANDBY
                      </span>
                    )}
                  </td>

                  {/* Tier 3 Badge */}
                  <td className="py-3.5 px-3 text-center">
                    {dev.isLocationAvailable ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-950 text-indigo-300 border border-indigo-500/40">
                        LOCKED
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-500">
                        NO LOCK
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-3">
                    <div className="text-slate-200">{dev.ipAddress}</div>
                    <div className="text-[10px] text-slate-500">{dev.networkType} | {dev.maskedMacAddress}</div>
                  </td>

                  <td className="py-3.5 px-3">
                    <div className="text-slate-200 font-bold">{dev.batteryLevelPct}% ({dev.isBatteryCharging ? 'Chg' : 'Bat'})</div>
                    <div className="text-[10px] text-slate-500">CPU {dev.cpuUsagePct}% | RAM {dev.memoryUsagePct}%</div>
                  </td>

                  <td className="py-3.5 px-3 text-slate-400 text-[11px]">
                    {dev.lastSeen}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => onTriggerHeartbeatCheck(dev.deviceId)}
                      className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-cyan-300 text-[10px] font-bold transition-all cursor-pointer"
                    >
                      Ping Node
                    </button>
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
