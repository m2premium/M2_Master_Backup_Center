import React, { useState } from 'react';
import {
  MapPin,
  Compass,
  Navigation,
  Shield,
  ShieldAlert,
  Clock,
  Radio,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Trash2,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Globe,
  Layers,
  Crosshair,
  Maximize2,
  Info,
} from 'lucide-react';
import {
  SdpDeviceRecord,
  SdpLocationDisplayStatus,
  SdpLocationHistoryItem,
  SdpLocationPermissionStatus,
} from '../../types';

interface SdpLocationMapViewProps {
  devices: SdpDeviceRecord[];
  locationHistory: SdpLocationHistoryItem[];
  onToggleLocationPermission: (deviceId: string, enabled: boolean) => void;
  onPauseLocation: (deviceId: string, isPaused: boolean) => void;
  onRevokeLocation: (deviceId: string) => void;
  onDeleteLocationHistory: (deviceId?: string) => void;
  onUpdateRetentionPolicy: (deviceId: string, policy: any) => void;
  onTestBrowserGeolocation?: () => void;
}

export const SdpLocationMapView: React.FC<SdpLocationMapViewProps> = ({
  devices,
  locationHistory,
  onToggleLocationPermission,
  onPauseLocation,
  onRevokeLocation,
  onDeleteLocationHistory,
  onUpdateRetentionPolicy,
  onTestBrowserGeolocation,
}) => {
  const [selectedDevice, setSelectedDevice] = useState<SdpDeviceRecord | null>(
    devices.find((d) => d.location && d.location.displayStatus === 'LIVE') || devices[0] || null
  );

  const [mapLayer, setMapLayer] = useState<'RADAR' | 'SATELLITE_GRID' | 'VECTOR'>('RADAR');
  const [showAccuracyRadius, setShowAccuracyRadius] = useState<boolean>(true);
  const [isLiveTesting, setIsLiveTesting] = useState<boolean>(false);
  const [liveGpsMessage, setLiveGpsMessage] = useState<string | null>(null);

  const permittedDevices = devices.filter(
    (d) =>
      d.locationPermissionStatus === 'ALLOW_ALWAYS' ||
      d.locationPermissionStatus === 'ALLOW_WHILE_USING' ||
      d.locationPermissionStatus === 'ALLOW'
  );

  const getStatusBadge = (status: SdpLocationDisplayStatus) => {
    switch (status) {
      case 'LIVE':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-950/90 text-emerald-300 border border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.3)]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            LIVE
          </span>
        );
      case 'RECENT':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-950/90 text-amber-300 border border-amber-500/40">
            <Clock className="w-3 h-3 text-amber-400" />
            RECENT (OLD CACHE)
          </span>
        );
      case 'OFFLINE':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-800 text-slate-400 border border-slate-700">
            OFFLINE
          </span>
        );
      case 'LOCATION_UNAVAILABLE':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-800 text-slate-400">
            UNAVAILABLE
          </span>
        );
      case 'PERMISSION_DENIED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-950/90 text-rose-300 border border-rose-500/50">
            <Lock className="w-3 h-3 text-rose-400" />
            PERMISSION DENIED
          </span>
        );
    }
  };

  const handleRunBrowserGpsTest = () => {
    if (!navigator.geolocation) {
      setLiveGpsMessage('Geolocation is not supported by your browser.');
      return;
    }
    setIsLiveTesting(true);
    setLiveGpsMessage('Requesting voluntary browser GPS permission via W3C Geolocation API...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLiveTesting(false);
        setLiveGpsMessage(
          `GPS Acquired: Lat ${pos.coords.latitude.toFixed(4)}, Lng ${pos.coords.longitude.toFixed(4)} (Accuracy ±${pos.coords.accuracy.toFixed(1)}m)`
        );
        if (onTestBrowserGeolocation) {
          onTestBrowserGeolocation();
        }
      },
      (err) => {
        setIsLiveTesting(false);
        setLiveGpsMessage(`Browser GPS Error: ${err.message} (Permission was rejected or timed out)`);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Privacy & Policy Controls Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-950/80 border border-indigo-500/50 flex items-center justify-center text-indigo-400 shrink-0 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
            <Compass className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-black uppercase text-indigo-400 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-500/30">
                LOCATION PERMISSION & GIS ENGINE
              </span>
              <span className="text-xs font-mono text-slate-400">Section 4 & 5 Controls</span>
            </div>
            <h2 className="text-lg font-black text-white mt-0.5">
              Approved GIS Radar & Visual Location Map
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl mt-0.5">
              Displays permitted coordinates with accuracy radius rings and explicit state tags (LIVE, RECENT, OFFLINE, DENIED). Old locations are never falsely claimed as live.
            </p>
          </div>
        </div>

        {/* Global Location Privacy Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleRunBrowserGpsTest}
            disabled={isLiveTesting}
            className="px-3 py-1.5 rounded-xl bg-indigo-950 hover:bg-indigo-900 border border-indigo-500/50 text-indigo-200 text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
            title="Query current browser W3C location"
          >
            <Crosshair className={`w-3.5 h-3.5 text-indigo-400 ${isLiveTesting ? 'animate-spin' : ''}`} />
            <span>{isLiveTesting ? 'Locking GPS...' : 'Test Browser GPS'}</span>
          </button>

          <button
            onClick={() => onDeleteLocationHistory()}
            className="px-3 py-1.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-rose-200 text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            title="Purge all historical coordinates across all devices"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-400" />
            <span>Delete History</span>
          </button>
        </div>
      </div>

      {liveGpsMessage && (
        <div className="bg-indigo-950/40 border border-indigo-500/40 rounded-2xl p-3 text-xs font-mono text-indigo-300 flex items-center gap-2">
          <Info className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>{liveGpsMessage}</span>
        </div>
      )}

      {/* Main Grid: Interactive Map / Radar Canvas & Device Location Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Visual Map / Radar Area */}
        <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-3xl p-4 shadow-2xl relative overflow-hidden min-h-[460px] flex flex-col justify-between">
          {/* Map Controls Overlay */}
          <div className="flex items-center justify-between gap-2 relative z-20">
            <div className="flex items-center gap-1 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl p-1 text-xs font-mono">
              <button
                onClick={() => setMapLayer('RADAR')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  mapLayer === 'RADAR' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Radar Grid
              </button>
              <button
                onClick={() => setMapLayer('SATELLITE_GRID')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  mapLayer === 'SATELLITE_GRID' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                GIS Coordinates
              </button>
            </div>

            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 bg-slate-900/90 border border-slate-800 px-2.5 py-1 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={showAccuracyRadius}
                  onChange={(e) => setShowAccuracyRadius(e.target.checked)}
                  className="rounded text-cyan-500 focus:ring-0"
                />
                <span>Accuracy Rings</span>
              </label>

              <div className="text-[11px] font-mono bg-slate-900/90 border border-slate-800 px-2.5 py-1 rounded-xl text-cyan-400 font-bold">
                {permittedDevices.length} Permitted / {devices.length} Total
              </div>
            </div>
          </div>

          {/* Simulated GIS Tactical Radar Canvas */}
          <div className="relative my-6 flex-1 min-h-[360px] flex items-center justify-center">
            {/* Concentric Radar Rings */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-[320px] h-[320px] rounded-full border border-cyan-500/20 animate-pulse" />
              <div className="w-[240px] h-[240px] rounded-full border border-cyan-500/30" />
              <div className="w-[160px] h-[160px] rounded-full border border-cyan-500/40" />
              <div className="w-[80px] h-[80px] rounded-full border border-cyan-500/60" />
              {/* Radar Sweep Line */}
              <div className="absolute w-[320px] h-[320px] rounded-full bg-gradient-to-tr from-cyan-500/10 via-transparent to-transparent animate-spin duration-1000" />
              {/* Axis Crosshairs */}
              <div className="absolute w-full h-[1px] bg-slate-800" />
              <div className="absolute h-full w-[1px] bg-slate-800" />
            </div>

            {/* Device Pinpoints on the Map Canvas */}
            <div className="relative z-10 w-full max-w-lg h-72">
              {devices.map((dev, idx) => {
                const isSelected = selectedDevice?.deviceId === dev.deviceId;
                const hasLoc = !!dev.location;
                const displayStatus = dev.location?.displayStatus || 'LOCATION_UNAVAILABLE';

                // Compute deterministic relative coordinates on radar display
                const positions = [
                  { top: '35%', left: '48%' },
                  { top: '25%', left: '65%' },
                  { top: '65%', left: '30%' },
                  { top: '80%', left: '80%' },
                  { top: '20%', left: '20%' },
                  { top: '50%', left: '50%' },
                ];
                const pos = positions[idx % positions.length];

                return (
                  <div
                    key={dev.deviceId}
                    style={{ top: pos.top, left: pos.left }}
                    onClick={() => setSelectedDevice(dev)}
                    className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all transform hover:scale-125 group z-20"
                  >
                    {/* Accuracy Radius Circle */}
                    {showAccuracyRadius && hasLoc && displayStatus === 'LIVE' && (
                      <div className="absolute -inset-4 rounded-full bg-cyan-500/15 border border-cyan-400/40 animate-ping pointer-events-none" />
                    )}

                    {/* Pin Marker */}
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shadow-lg border-2 transition-all ${
                        displayStatus === 'LIVE'
                          ? 'bg-emerald-500 border-white text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.8)]'
                          : displayStatus === 'RECENT'
                          ? 'bg-amber-500 border-amber-200 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.7)]'
                          : displayStatus === 'PERMISSION_DENIED'
                          ? 'bg-rose-600 border-rose-200 text-white'
                          : 'bg-slate-700 border-slate-500 text-slate-300'
                      } ${isSelected ? 'ring-4 ring-cyan-400 ring-offset-2 ring-offset-slate-950 scale-110' : ''}`}
                    >
                      <MapPin className="w-4 h-4" />
                    </div>

                    {/* Tooltip Tag */}
                    <div className="absolute left-1/2 -translate-x-1/2 -bottom-6 bg-slate-900/95 border border-slate-800 px-2 py-0.5 rounded text-[9px] font-mono text-slate-200 whitespace-nowrap shadow-md opacity-90 group-hover:opacity-100">
                      {dev.deviceName.split(' ')[0]} ({displayStatus})
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Map Footer Info */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800 text-xs font-mono text-slate-400 relative z-20">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400" /> Live (Active GPS)
              </span>
              <span className="flex items-center gap-1.5 text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-400" /> Recent (Stale Cache)
              </span>
              <span className="flex items-center gap-1.5 text-rose-400">
                <span className="w-2 h-2 rounded-full bg-rose-400" /> Denied by User
              </span>
            </div>
            <div className="text-slate-500">
              Approved Map Provider: Google Maps / W3C High-Accuracy GIS Engine
            </div>
          </div>
        </div>

        {/* Right Details Panel: Selected Device Location & Granular Privacy Controls */}
        <div className="lg:col-span-4 space-y-4">
          {selectedDevice ? (
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-cyan-400">{selectedDevice.deviceId}</span>
                    {getStatusBadge(selectedDevice.location?.displayStatus || 'LOCATION_UNAVAILABLE')}
                  </div>
                  <h3 className="text-sm font-bold text-white mt-1">{selectedDevice.deviceName}</h3>
                  <p className="text-[11px] text-slate-400 font-mono">
                    {selectedDevice.manufacturer} {selectedDevice.model}
                  </p>
                </div>
              </div>

              {/* Coordinates & Accuracy Details */}
              {selectedDevice.location && selectedDevice.location.displayStatus !== 'PERMISSION_DENIED' ? (
                <div className="space-y-3 font-mono text-xs">
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between text-slate-400 text-[11px]">
                      <span>Coordinates (Lat, Lng)</span>
                      <span className="text-cyan-400 font-bold">WGS 84</span>
                    </div>
                    <div className="text-sm font-black text-white">
                      {selectedDevice.location.latitude.toFixed(6)}, {selectedDevice.location.longitude.toFixed(6)}
                    </div>
                    <div className="text-[11px] text-slate-300">
                      {selectedDevice.location.addressLabel}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-2.5 space-y-0.5">
                      <span className="text-slate-500 text-[10px]">Accuracy Radius</span>
                      <div className="text-emerald-400 font-bold">±{selectedDevice.location.accuracyRadiusMeters} meters</div>
                    </div>
                    <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-2.5 space-y-0.5">
                      <span className="text-slate-500 text-[10px]">Last Timestamp</span>
                      <div className="text-slate-200 truncate">{selectedDevice.location.lastUpdateRelative}</div>
                    </div>
                    <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-2.5 space-y-0.5">
                      <span className="text-slate-500 text-[10px]">Geofence Zone</span>
                      <div className="text-indigo-400 font-bold">{selectedDevice.location.geofenceZone || 'N/A'}</div>
                    </div>
                    <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-2.5 space-y-0.5">
                      <span className="text-slate-500 text-[10px]">Speed / Heading</span>
                      <div className="text-slate-200">{selectedDevice.location.speedMps || 0} m/s ({selectedDevice.location.headingDegrees || 0}°)</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-6 text-center space-y-2">
                  <Lock className="w-8 h-8 text-rose-400 mx-auto" />
                  <div className="text-xs font-bold text-slate-300">Location Data Unavailable or Denied</div>
                  <p className="text-[11px] text-slate-500">
                    This device either has location disabled or the user explicitly opted out. Operating-system permissions are strictly respected.
                  </p>
                </div>
              )}

              {/* Section 5: Dedicated Privacy Controls for this Device */}
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
                  Location Privacy Controls (Section 5)
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() =>
                      onToggleLocationPermission(
                        selectedDevice.deviceId,
                        selectedDevice.locationPermissionStatus === 'DENY'
                      )
                    }
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                      selectedDevice.locationPermissionStatus !== 'DENY'
                        ? 'bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                    }`}
                  >
                    {selectedDevice.locationPermissionStatus !== 'DENY' ? 'LOCATION: ON' : 'LOCATION: OFF'}
                  </button>

                  <button
                    onClick={() => onPauseLocation(selectedDevice.deviceId, !selectedDevice.isLocationPaused)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                      selectedDevice.isLocationPaused
                        ? 'bg-amber-950/80 hover:bg-amber-900 border border-amber-500/40 text-amber-300'
                        : 'bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400'
                    }`}
                  >
                    {selectedDevice.isLocationPaused ? (
                      <>
                        <Play className="w-3 h-3" />
                        <span>Resume</span>
                      </>
                    ) : (
                      <>
                        <Pause className="w-3 h-3" />
                        <span>Pause</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Retention Policy Selector */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-500">History Retention Policy (Data Minimization):</label>
                  <select
                    value={selectedDevice.locationRetentionPolicy}
                    onChange={(e) => onUpdateRetentionPolicy(selectedDevice.deviceId, e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-300 font-mono focus:outline-none focus:border-cyan-500"
                  >
                    <option value="EPHEMERAL">Ephemeral (Zero persistent history)</option>
                    <option value="1_HOUR">1 Hour Retention</option>
                    <option value="24_HOURS">24 Hours Retention (Default)</option>
                    <option value="7_DAYS">7 Days Retention</option>
                    <option value="30_DAYS">30 Days Maximum</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => onRevokeLocation(selectedDevice.deviceId)}
                    className="flex-1 px-2.5 py-1.5 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-500/40 text-rose-300 text-[11px] font-mono font-bold transition-all cursor-pointer"
                  >
                    Revoke Permission
                  </button>
                  <button
                    onClick={() => onDeleteLocationHistory(selectedDevice.deviceId)}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white text-[11px] font-mono transition-all cursor-pointer"
                    title="Flush this device's location trail"
                  >
                    Clear History
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 text-center text-slate-500">
              Select a device marker on the map to inspect location telemetry.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
