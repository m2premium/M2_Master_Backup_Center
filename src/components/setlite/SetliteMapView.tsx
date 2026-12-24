import React, { useState, useEffect, useRef } from 'react';
import {
  Compass,
  Crosshair,
  ExternalLink,
  Eye,
  Layers,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Navigation,
  Radio,
  RotateCw,
  Search,
  Sliders,
  ZoomIn,
  ZoomOut,
  MapPin,
  Sparkles,
  Shield,
} from 'lucide-react';
import { GeoCoordinates, MapMode, StreetViewData } from '../../types/setlite';
import { M2TrackedApplication } from '../../types/m2TrackingTypes';

interface SetliteMapViewProps {
  coords: GeoCoordinates;
  mapMode: MapMode;
  onSetMapMode: (mode: MapMode) => void;
  zoomLevel: number;
  onSetZoomLevel: (zoom: number) => void;
  onTriggerStreetView: () => void;
  streetViewData: StreetViewData;
  applications?: M2TrackedApplication[];
  onSelectApplication?: (app: M2TrackedApplication) => void;
}

export const SetliteMapView: React.FC<SetliteMapViewProps> = ({
  coords,
  mapMode,
  onSetMapMode,
  zoomLevel,
  onSetZoomLevel,
  onTriggerStreetView,
  streetViewData,
  applications = [],
  onSelectApplication,
}) => {
  const [radarActive, setRadarActive] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showCoordinateOverlay, setShowCoordinateOverlay] = useState<boolean>(true);
  const [showAppsOverlay, setShowAppsOverlay] = useState<boolean>(true);
  const [selectedAppOnMap, setSelectedAppOnMap] = useState<M2TrackedApplication | null>(null);
  const [mapTilt, setMapTilt] = useState<number>(0);
  const [mapRotation, setMapRotation] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearching, setIsSearching] = useState<boolean>(false);


  // Auto detect if user zooms in very close (≥ 18) to suggest or trigger Street View
  const isStreetLevelThreshold = zoomLevel >= 18;

  const handleZoomIn = () => {
    const nextZoom = Math.min(21, zoomLevel + 1);
    onSetZoomLevel(nextZoom);
  };

  const handleZoomOut = () => {
    const nextZoom = Math.max(2, zoomLevel - 1);
    onSetZoomLevel(nextZoom);
  };

  // Google Maps Embed URL generated dynamically from coordinates and map type
  const getGoogleMapsEmbedUrl = () => {
    const mapTypeParam =
      mapMode === 'satellite' || mapMode === 'hybrid'
        ? 'k'
        : mapMode === 'terrain'
        ? 'p'
        : 'm';
    return `https://maps.google.com/maps?q=${coords.latitude},${coords.longitude}&z=${zoomLevel}&t=${mapTypeParam}&output=embed`;
  };

  // Direct Google Maps Link
  const openExternalGoogleMaps = () => {
    window.open(
      `https://www.google.com/maps/@${coords.latitude},${coords.longitude},${zoomLevel}z`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div
      id="setlite-map-view-container"
      className={`bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden flex flex-col transition-all duration-300 ${
        isFullscreen ? 'fixed inset-4 z-50 shadow-2xl bg-slate-950' : 'h-[620px] relative'
      }`}
    >
      {/* Top Map Control Bar */}
      <div className="bg-slate-950/90 border-b border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs z-10">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 font-semibold text-slate-200">
            <MapIcon className="w-4 h-4 text-cyan-400" />
            <span>Interactive Map & Multi-Layer View</span>
          </div>

          <span className="hidden sm:inline-block text-slate-600">|</span>

          {/* Map Layer Mode Switcher */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5">
            {(['hybrid', 'satellite', 'standard', 'terrain', 'dark'] as MapMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => onSetMapMode(mode)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium capitalize transition-all ${
                  mapMode === mode
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Actions & Street View Notice */}
        <div className="flex items-center gap-2">
          {isStreetLevelThreshold && (
            <button
              onClick={onTriggerStreetView}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 flex items-center gap-1.5 animate-bounce"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Street View Ready (Zoom {zoomLevel})</span>
            </button>
          )}

          <button
            onClick={() => setRadarActive(!radarActive)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium border flex items-center gap-1 transition-all ${
              radarActive
                ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
            }`}
            title="Toggle Radar Sweep"
          >
            <Radio className={`w-3.5 h-3.5 ${radarActive ? 'animate-spin text-cyan-400' : ''}`} />
            <span className="hidden md:inline">Radar Sweep</span>
          </button>

          <button
            onClick={openExternalGoogleMaps}
            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1"
            title="Open in Google Maps"
          >
            <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden md:inline">Google Maps</span>
          </button>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Map Body / Embed Viewport */}
      <div className="relative flex-1 bg-slate-950 overflow-hidden select-none">
        {/* Google Maps iFrame */}
        <iframe
          title="Google Map Geolocation View"
          src={getGoogleMapsEmbedUrl()}
          className="w-full h-full border-0 filter contrast-105 saturate-110"
          loading="lazy"
          allowFullScreen
        />

        {/* Tactical Radar Sweep Overlay */}
        {radarActive && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
            {/* Concentric radar rings */}
            <div className="w-[300px] h-[300px] rounded-full border border-cyan-500/20 animate-ping absolute" style={{ animationDuration: '4s' }} />
            <div className="w-[500px] h-[500px] rounded-full border border-cyan-500/15 absolute" />
            <div className="w-[700px] h-[700px] rounded-full border border-cyan-500/10 absolute" />

            {/* Rotating radar line */}
            <div
              className="w-[800px] h-[800px] rounded-full absolute pointer-events-none"
              style={{
                background: 'conic-gradient(from 0deg at 50% 50%, rgba(6, 182, 212, 0.25) 0deg, rgba(6, 182, 212, 0) 60deg)',
                animation: 'spin 5s linear infinite',
              }}
            />
          </div>
        )}

        {/* Center Target Reticle / GPS Crosshair */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="relative flex items-center justify-center">
            <div className="w-12 h-12 rounded-full border-2 border-emerald-400/80 bg-emerald-500/10 animate-pulse flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-400/30" />
            </div>
            {/* Reticle tick marks */}
            <div className="w-16 h-0.5 bg-emerald-400/50 absolute" />
            <div className="h-16 w-0.5 bg-emerald-400/50 absolute" />
          </div>
        </div>

        {/* Tracked Applications Map Nodes Chip Bar */}
        {applications.length > 0 && showAppsOverlay && (
          <div className="absolute top-14 left-4 right-14 flex items-center gap-1.5 overflow-x-auto custom-scrollbar z-20 pb-1 pointer-events-auto">
            <span className="px-2 py-1 rounded-lg bg-slate-950/90 border border-slate-800 text-[10px] font-mono text-cyan-400 font-bold flex items-center gap-1 flex-shrink-0 shadow-lg">
              <Shield className="w-3 h-3 text-cyan-400" />
              <span>Tracked Nodes:</span>
            </span>
            {applications.map((app) => (
              <button
                key={app.id}
                onClick={() => {
                  setSelectedAppOnMap(app);
                  if (onSelectApplication) onSelectApplication(app);
                }}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-mono flex items-center gap-1.5 flex-shrink-0 backdrop-blur-md shadow-lg transition-all cursor-pointer border ${
                  selectedAppOnMap?.id === app.id
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300 font-black'
                    : 'bg-slate-950/85 hover:bg-slate-900 border-slate-800 text-slate-300 hover:text-cyan-300'
                }`}
                title={`#${app.childRegNumber} ${app.name} (${app.location.city}, ${app.location.country})`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    app.onlineStatus === 'ONLINE' ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'
                  }`}
                />
                <span>#{app.childRegNumber} {app.name.slice(0, 14)}...</span>
              </button>
            ))}
          </div>
        )}

        {/* Selected App Map Quick Flyout */}
        {selectedAppOnMap && (
          <div className="absolute top-26 left-4 bg-slate-950/95 border border-cyan-500/60 rounded-xl p-3 text-xs font-mono text-slate-200 z-30 shadow-2xl space-y-1.5 max-w-xs animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <span className="font-bold text-cyan-300">#{selectedAppOnMap.childRegNumber} {selectedAppOnMap.name}</span>
              <button
                onClick={() => setSelectedAppOnMap(null)}
                className="text-slate-400 hover:text-slate-100 cursor-pointer text-[10px]"
              >
                ✕
              </button>
            </div>
            <div className="text-[11px] text-slate-300">
              <div>Location: <strong className="text-emerald-400">{selectedAppOnMap.location.city}, {selectedAppOnMap.location.country}</strong></div>
              <div>Coords: <strong className="text-slate-200">{selectedAppOnMap.location.latitude.toFixed(4)}°, {selectedAppOnMap.location.longitude.toFixed(4)}°</strong></div>
              <div>IP Carrier: <strong className="text-cyan-400">{selectedAppOnMap.location.ipAddress}</strong></div>
              <div>Latency: <strong className="text-emerald-400">{selectedAppOnMap.telemetry.latencyMs}ms</strong></div>
              <div>Status: <strong className={selectedAppOnMap.onlineStatus === 'ONLINE' ? 'text-emerald-400' : 'text-rose-400'}>{selectedAppOnMap.onlineStatus}</strong></div>
            </div>
          </div>
        )}

        {/* Floating Controls Overlay (Zoom / Center / Street Level) */}

        <div className="absolute right-4 bottom-6 flex flex-col gap-2 z-20">
          <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-lg p-1 flex flex-col shadow-xl">
            <button
              onClick={handleZoomIn}
              className="p-2 text-slate-300 hover:text-cyan-300 hover:bg-slate-800 rounded transition-all"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <div className="h-px bg-slate-800 my-0.5" />
            <button
              onClick={handleZoomOut}
              className="p-2 text-slate-300 hover:text-cyan-300 hover:bg-slate-800 rounded transition-all"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => onSetZoomLevel(15)}
            className="p-2.5 bg-slate-900/90 backdrop-blur-md border border-slate-800 hover:border-emerald-500/40 text-slate-300 hover:text-emerald-400 rounded-lg shadow-xl transition-all"
            title="Recenter GPS Position"
          >
            <Crosshair className="w-4 h-4" />
          </button>

          <button
            onClick={onTriggerStreetView}
            className="p-2.5 bg-slate-900/90 backdrop-blur-md border border-slate-800 hover:border-amber-500/40 text-slate-300 hover:text-amber-400 rounded-lg shadow-xl transition-all"
            title="Jump to Street Level"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Coordinate & Telemetry HUD Overlay */}
        {showCoordinateOverlay && (
          <div className="absolute left-4 bottom-6 bg-slate-950/85 backdrop-blur-md border border-slate-800 rounded-lg p-3 max-w-sm text-xs font-mono shadow-2xl z-20 space-y-1.5">
            <div className="flex items-center justify-between text-slate-400 pb-1 border-b border-slate-800">
              <span className="flex items-center gap-1 text-[11px] font-sans font-semibold text-slate-200">
                <Navigation className="w-3 h-3 text-emerald-400" />
                Live Crosshair Telemetry
              </span>
              <span className="text-[10px] text-cyan-400">Zoom: {zoomLevel}x</span>
            </div>

            <div className="grid grid-cols-2 gap-x-3 text-[11px]">
              <div>
                <span className="text-slate-500">LAT: </span>
                <span className="text-emerald-300 font-bold">{coords.latitude.toFixed(6)}°</span>
              </div>
              <div>
                <span className="text-slate-500">LNG: </span>
                <span className="text-emerald-300 font-bold">{coords.longitude.toFixed(6)}°</span>
              </div>
              <div>
                <span className="text-slate-500">ACCURACY: </span>
                <span className="text-amber-300">±{coords.accuracy.toFixed(1)}m</span>
              </div>
              <div>
                <span className="text-slate-500">ALT: </span>
                <span className="text-slate-300">{coords.altitude ? `${coords.altitude.toFixed(1)}m` : '0m'}</span>
              </div>
            </div>

            <div className="text-[10px] text-slate-400 truncate pt-1 border-t border-slate-800/80">
              {streetViewData.address || 'Market St, San Francisco, CA'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
