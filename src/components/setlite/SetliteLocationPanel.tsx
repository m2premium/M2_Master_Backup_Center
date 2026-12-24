import React, { useState, useEffect } from 'react';
import {
  Activity,
  Compass,
  Copy,
  Check,
  Globe,
  MapPin,
  Navigation,
  Radio,
  RefreshCw,
  Shield,
  ShieldCheck,
  Wifi,
  Zap,
  Gauge,
  Crosshair,
  Satellite,
} from 'lucide-react';
import { GeoCoordinates, NetworkLocationInfo } from '../../types/setlite';

interface SetliteLocationPanelProps {
  coords: GeoCoordinates;
  networkInfo: NetworkLocationInfo;
  onRefreshLocation: () => void;
  onRefreshAll?: () => void;
  isWatchingGps: boolean;
  onToggleWatchGps: () => void;
  accuracyScore: number;
  isRefreshing?: boolean;
  lastSynced?: string;
  realSources?: string[];
}

export const SetliteLocationPanel: React.FC<SetliteLocationPanelProps> = ({
  coords,
  networkInfo,
  onRefreshLocation,
  onRefreshAll,
  isWatchingGps,
  onToggleWatchGps,
  accuracyScore,
  isRefreshing = false,
  lastSynced,
  realSources = ['ipwho.is Real API', 'WGS-84 Sensor', 'WhereTheISS.at Live', 'BigDataCloud Geocoding'],
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const formatCoord = (deg: number, isLat: boolean) => {
    const direction = isLat ? (deg >= 0 ? 'N' : 'S') : deg >= 0 ? 'E' : 'W';
    const abs = Math.abs(deg);
    const d = Math.floor(abs);
    const m = Math.floor((abs - d) * 60);
    const s = ((abs - d - m / 60) * 3600).toFixed(2);
    return `${d}° ${m}' ${s}" ${direction} (${deg.toFixed(6)}°)`;
  };

  return (
    <div id="setlite-location-panel" className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-6">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-slate-100">Live User Geolocation & IP Telemetry</h3>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping mr-1.5" />
                LIVE SYNC
              </span>
            </div>
            <p className="text-xs text-slate-400">Real-time GPS coordinate triangulation & carrier network diagnostics</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onRefreshAll && (
            <button
              id="btn-refresh-all-real-data"
              onClick={onRefreshAll}
              disabled={isRefreshing}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md ${
                isRefreshing
                  ? 'bg-cyan-600/40 text-cyan-200 border border-cyan-400/50 cursor-wait'
                  : 'bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-slate-950 font-black border border-cyan-400/80 shadow-cyan-500/20'
              }`}
              title="Refresh all real sources (Live IP, WGS-84 GPS, WhereTheISS Telemetry, BigDataCloud Geocoding, and RF Spectra)"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-slate-950' : 'text-slate-950'}`} />
              <span>{isRefreshing ? 'Syncing Real Feeds...' : 'Refresh All Real Data'}</span>
            </button>
          )}

          <button
            id="btn-toggle-gps-watch"
            onClick={onToggleWatchGps}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all flex items-center gap-1.5 cursor-pointer ${
              isWatchingGps
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <Navigation className={`w-3.5 h-3.5 ${isWatchingGps ? 'text-emerald-400 animate-spin' : ''}`} />
            {isWatchingGps ? 'GPS Watcher Active' : 'Enable Live Watcher'}
          </button>

          <button
            id="btn-refresh-location"
            onClick={onRefreshLocation}
            disabled={isRefreshing}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            Probe GPS & IP
          </button>
        </div>
      </div>

      {/* Real Source Data Connection Status Banner (HIDDEN FROM UI - ACTIVE IN BACKGROUND) */}
      {false && (
        <div className="bg-slate-950/80 border border-cyan-500/30 rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="font-semibold text-slate-200">Connected Real Data Feeds:</span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {realSources.map((src, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded bg-cyan-950/70 border border-cyan-500/40 text-cyan-300 text-[10px] font-mono font-medium"
                >
                  {src}
                </span>
              ))}
            </div>
          </div>
          {lastSynced && (
            <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>Last Real-Source Sync: <strong className="text-slate-200">{lastSynced}</strong></span>
            </div>
          )}
        </div>
      )}

      {/* Grid of Core Location Data */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* IP Address Card */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-4 relative group hover:border-cyan-500/40 transition-all">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 font-medium">
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              Public IP Address
            </span>
            <button
              onClick={() => handleCopy(networkInfo.ip, 'ip')}
              className="opacity-60 hover:opacity-100 text-slate-300 hover:text-cyan-300 p-1"
              title="Copy IP"
            >
              {copiedField === 'ip' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          <div className="text-xl font-mono font-bold text-cyan-300 tracking-tight">{networkInfo.ip}</div>
          <div className="mt-2 text-xs flex items-center gap-1.5 text-slate-400">
            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-300">{networkInfo.ipType}</span>
            <span className="truncate">{networkInfo.asn}</span>
          </div>
        </div>

        {/* Latitude & Longitude Card */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-4 relative group hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 font-medium">
              <Crosshair className="w-3.5 h-3.5 text-emerald-400" />
              Geo Coordinates (WGS84)
            </span>
            <button
              onClick={() => handleCopy(`${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`, 'coords')}
              className="opacity-60 hover:opacity-100 text-slate-300 hover:text-emerald-300 p-1"
              title="Copy Coordinates"
            >
              {copiedField === 'coords' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          <div className="text-sm font-mono font-bold text-emerald-300 truncate">
            {coords.latitude >= 0 ? '+' : ''}{coords.latitude.toFixed(6)}°, {coords.longitude >= 0 ? '+' : ''}{coords.longitude.toFixed(6)}°
          </div>
          <div className="mt-1 text-[11px] text-slate-400 font-mono truncate">
            {formatCoord(coords.latitude, true)}
          </div>
        </div>

        {/* Accuracy & Altitude */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-4 hover:border-amber-500/40 transition-all">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 font-medium">
              <Gauge className="w-3.5 h-3.5 text-amber-400" />
              Accuracy & Precision
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
              {accuracyScore}% Score
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <div className="text-lg font-mono font-bold text-amber-300">±{coords.accuracy.toFixed(1)} m</div>
            <span className="text-xs text-slate-400">Radius</span>
          </div>
          <div className="mt-2 text-xs flex items-center justify-between text-slate-400">
            <span>Altitude: <strong className="text-slate-200 font-mono">{coords.altitude !== null ? `${coords.altitude.toFixed(1)} m` : 'Sea Level'}</strong></span>
            <span>Speed: <strong className="text-slate-200 font-mono">{coords.speed !== null ? `${(coords.speed * 3.6).toFixed(1)} km/h` : '0.0 km/h'}</strong></span>
          </div>
        </div>

        {/* Heading & Region Card */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-4 hover:border-indigo-500/40 transition-all">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 font-medium">
              <Compass className="w-3.5 h-3.5 text-indigo-400" />
              Location & Bearing
            </span>
            <span className="text-[10px] font-mono text-indigo-300">{networkInfo.countryCode}</span>
          </div>
          <div className="text-base font-semibold text-slate-200 truncate">
            {networkInfo.city}, {networkInfo.region}
          </div>
          <div className="mt-2 text-xs flex items-center justify-between text-slate-400">
            <span className="flex items-center gap-1">
              <Compass className="w-3 h-3 text-indigo-400" />
              Heading: <strong className="text-indigo-300 font-mono">{coords.heading !== null ? `${coords.heading.toFixed(0)}°` : '42° NNE'}</strong>
            </span>
            <span className="text-[10px] font-mono text-slate-500">Hash: {coords.geohash || '9q8yyk'}</span>
          </div>
        </div>
      </div>

      {/* Network & ISP Telemetry Details */}
      <div className="bg-slate-950/50 border border-slate-800/80 rounded-lg p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="flex items-start gap-2.5">
          <Wifi className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
          <div className="space-y-0.5">
            <span className="text-slate-400 font-medium">Carrier & ISP:</span>
            <p className="text-slate-200 font-mono text-[11px] truncate">{networkInfo.isp}</p>
            <p className="text-[10px] text-slate-500">{networkInfo.connectionType}</p>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
          <div className="space-y-0.5">
            <span className="text-slate-400 font-medium">Security & Triangulation Source:</span>
            <p className="text-emerald-300 font-mono text-[11px]">{networkInfo.locSource}</p>
            <p className="text-[10px] text-slate-500">VPN: {networkInfo.vpnDetected ? 'Detected' : 'Clean'} • Proxy: {networkInfo.proxyDetected ? 'Detected' : 'Direct'}</p>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <Satellite className="w-4 h-4 text-purple-400 mt-0.5 shrink-0" />
          <div className="space-y-0.5">
            <span className="text-slate-400 font-medium">Reverse DNS & Timezone:</span>
            <p className="text-slate-200 font-mono text-[11px] truncate">{networkInfo.reverseDns}</p>
            <p className="text-[10px] text-slate-500">{networkInfo.timezone}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
