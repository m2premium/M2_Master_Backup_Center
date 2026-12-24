import React, { useState } from 'react';
import {
  Smartphone,
  Tablet,
  Laptop,
  Monitor,
  Globe,
  Radio,
  Search,
  Filter,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Battery,
  BatteryCharging,
  Wifi,
  Cpu,
  HardDrive,
  Clock,
  Eye,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Trash2,
  Lock,
  Layers,
  ChevronRight,
  ExternalLink,
  Plus,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { SdpDeviceRecord, SdpDeviceType, SdpConnectionStatus } from '../../types';

interface SdpDeviceRegistryViewProps {
  devices: SdpDeviceRecord[];
  onSelectDevice: (device: SdpDeviceRecord) => void;
  onToggleMonitoring: (deviceId: string) => void;
  onOpenRegisterModal: () => void;
  onDeleteDevice: (deviceId: string) => void;
  onOpenConsentModal: (device: SdpDeviceRecord) => void;
}

export const SdpDeviceRegistryView: React.FC<SdpDeviceRegistryViewProps> = ({
  devices,
  onSelectDevice,
  onToggleMonitoring,
  onOpenRegisterModal,
  onDeleteDevice,
  onOpenConsentModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const filteredDevices = devices.filter((dev) => {
    const matchSearch =
      dev.deviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dev.deviceId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dev.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dev.operatingSystem.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dev.ipAddress.toLowerCase().includes(searchTerm.toLowerCase());

    const matchType = typeFilter === 'ALL' || dev.deviceType === typeFilter;
    const matchStatus = statusFilter === 'ALL' || dev.connectionStatus === statusFilter;

    return matchSearch && matchType && matchStatus;
  });

  const getDeviceIcon = (type: SdpDeviceType) => {
    switch (type) {
      case 'ANDROID_PHONE':
      case 'IOS_PHONE':
        return <Smartphone className="w-5 h-5 text-cyan-400" />;
      case 'ANDROID_TABLET':
      case 'IOS_TABLET':
        return <Tablet className="w-5 h-5 text-indigo-400" />;
      case 'MAC_COMPUTER':
      case 'WINDOWS_COMPUTER':
        return <Laptop className="w-5 h-5 text-purple-400" />;
      case 'WEB_CLIENT':
        return <Globe className="w-5 h-5 text-emerald-400" />;
      default:
        return <Monitor className="w-5 h-5 text-amber-400" />;
    }
  };

  const getConnectionBadge = (status: SdpConnectionStatus) => {
    switch (status) {
      case 'ONLINE':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            ONLINE
          </span>
        );
      case 'OFFLINE':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-800 text-slate-400 border border-slate-700">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
            OFFLINE
          </span>
        );
      case 'CONNECTING':
      case 'SYNCING':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-spin" />
            {status}
          </span>
        );
      case 'SUSPENDED':
      case 'REVOKED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-950/80 text-rose-300 border border-rose-500/40">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
            {status}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-800 text-slate-400">
            {status}
          </span>
        );
    }
  };

  const getLocationBadge = (permission: string, hasLocation: boolean) => {
    if (permission === 'DENY' || permission === 'REVOKED') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-rose-950/60 text-rose-300 border border-rose-500/30">
          <Lock className="w-3 h-3 text-rose-400" />
          DENIED
        </span>
      );
    }
    if (permission === 'NOT_REQUESTED') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-slate-800 text-slate-400 border border-slate-700">
          UNREQUESTED
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-indigo-950/60 text-indigo-300 border border-indigo-500/40">
        <MapPin className="w-3 h-3 text-indigo-400" />
        {permission === 'ALLOW_ALWAYS' ? 'ALWAYS' : 'WHILE USING'}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Search & Filter Toolbar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-2.5">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by Device ID, Name, Model, OS or IP..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500 font-mono"
          >
            <option value="ALL">All Device Types ({devices.length})</option>
            <option value="ANDROID_PHONE">Android Phones</option>
            <option value="IOS_PHONE">iOS iPhones</option>
            <option value="ANDROID_TABLET">Android Tablets</option>
            <option value="IOS_TABLET">iPad Tablets</option>
            <option value="WINDOWS_COMPUTER">Windows Computers</option>
            <option value="MAC_COMPUTER">Mac Computers</option>
            <option value="WEB_CLIENT">Web Clients</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500 font-mono"
          >
            <option value="ALL">All Statuses</option>
            <option value="ONLINE">Online Only</option>
            <option value="OFFLINE">Offline Only</option>
            <option value="SUSPENDED">Suspended Only</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenRegisterModal}
            className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Plus className="w-3.5 h-3.5 text-slate-950" />
            <span>Register New Device</span>
          </button>
        </div>
      </div>

      {/* Devices Grid / List */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredDevices.length === 0 ? (
          <div className="col-span-full bg-slate-900/60 border border-slate-800 rounded-2xl p-10 text-center space-y-3">
            <Smartphone className="w-10 h-10 text-slate-600 mx-auto" />
            <div className="text-base font-bold text-slate-300">No registered devices match filter</div>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Try adjusting your search criteria or register a new phone, tablet, or workstation using the Register Device button.
            </p>
          </div>
        ) : (
          filteredDevices.map((dev) => (
            <div
              key={dev.deviceId}
              className="bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-4 shadow-lg transition-all space-y-3.5 relative overflow-hidden group hover:shadow-[0_0_20px_rgba(6,182,212,0.15)]"
            >
              {/* Header card info */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0 group-hover:border-cyan-500/40">
                    {getDeviceIcon(dev.deviceType)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-cyan-400">{dev.deviceId}</span>
                      {getConnectionBadge(dev.connectionStatus)}
                    </div>
                    <h3 className="text-sm font-bold text-white mt-0.5 group-hover:text-cyan-200 transition-colors">
                      {dev.deviceName}
                    </h3>
                    <p className="text-[11px] text-slate-400 font-mono">
                      {dev.manufacturer} {dev.model}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => onSelectDevice(dev)}
                  className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  title="Inspect full device specs"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>

              {/* Specs pill row */}
              <div className="grid grid-cols-2 gap-2 bg-slate-950/60 border border-slate-800/80 rounded-xl p-2.5 text-[11px] font-mono">
                <div className="space-y-0.5">
                  <span className="text-slate-500 text-[10px]">OS & Platform</span>
                  <div className="text-slate-200 truncate">{dev.operatingSystem} {dev.osVersion}</div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-slate-500 text-[10px]">IP & Network</span>
                  <div className="text-cyan-300 truncate">{dev.ipAddress} ({dev.networkType})</div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-slate-500 text-[10px]">Battery & Power</span>
                  <div className="flex items-center gap-1.5 text-slate-200">
                    {dev.isBatteryCharging ? (
                      <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Battery className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    <span>{dev.batteryLevelPct}%</span>
                    <span className="text-[9px] text-slate-500">{dev.isBatteryCharging ? '(Charging)' : ''}</span>
                  </div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-slate-500 text-[10px]">Location Permission</span>
                  <div>{getLocationBadge(dev.locationPermissionStatus, !!dev.location)}</div>
                </div>
              </div>

              {/* Child App Association if present */}
              {dev.associatedChildApp && (
                <div className="bg-purple-950/20 border border-purple-500/20 rounded-xl p-2 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5 text-purple-400" />
                    <span className="text-purple-200 font-bold truncate">{dev.associatedChildApp.applicationName}</span>
                  </div>
                  <span className="text-[10px] font-mono text-purple-300 bg-purple-900/40 px-1.5 py-0.5 rounded border border-purple-500/30">
                    V{dev.associatedChildApp.applicationVersion}
                  </span>
                </div>
              )}

              {/* Footer controls & telemetry last seen */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px]">
                <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[10px]">
                  <Clock className="w-3 h-3 text-slate-500" />
                  <span>{dev.lastSeen}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onOpenConsentModal(dev)}
                    className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-cyan-300 text-[10px] font-mono font-bold transition-all cursor-pointer"
                    title="View explicit consent disclosures"
                  >
                    Consent
                  </button>

                  <button
                    onClick={() => onToggleMonitoring(dev.deviceId)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold transition-all flex items-center gap-1 cursor-pointer ${
                      dev.monitoringStatus === 'ACTIVE'
                        ? 'bg-amber-950/60 hover:bg-amber-900/80 border border-amber-500/40 text-amber-300'
                        : 'bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-500/40 text-emerald-300'
                    }`}
                    title={dev.monitoringStatus === 'ACTIVE' ? 'Pause monitoring' : 'Resume monitoring'}
                  >
                    {dev.monitoringStatus === 'ACTIVE' ? (
                      <>
                        <Pause className="w-3 h-3" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3" />
                        <span>Resume</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => onDeleteDevice(dev.deviceId)}
                    className="p-1 rounded-lg bg-slate-950 hover:bg-rose-950/60 border border-slate-800 hover:border-rose-500/40 text-slate-500 hover:text-rose-300 transition-colors cursor-pointer"
                    title="Revoke & Unregister Device"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
