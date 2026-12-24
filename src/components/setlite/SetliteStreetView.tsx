import React, { useState } from 'react';
import {
  Compass,
  Crosshair,
  ExternalLink,
  Eye,
  Globe,
  MapPin,
  Maximize2,
  Minimize2,
  Navigation,
  RotateCcw,
  RotateCw,
  Sliders,
  ZoomIn,
  ZoomOut,
  Building,
  Footprints,
  Sparkles,
} from 'lucide-react';
import { GeoCoordinates, StreetViewData } from '../../types/setlite';

interface SetliteStreetViewProps {
  coords: GeoCoordinates;
  streetViewData: StreetViewData;
  onUpdateHeading?: (heading: number) => void;
  onReturnToMap?: () => void;
}

export const SetliteStreetView: React.FC<SetliteStreetViewProps> = ({
  coords,
  streetViewData,
  onUpdateHeading,
  onReturnToMap,
}) => {
  const [heading, setHeading] = useState<number>(streetViewData.heading || 42);
  const [pitch, setPitch] = useState<number>(0);
  const [fov, setFov] = useState<number>(90);
  const [isSimulated3DActive, setIsSimulated3DActive] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const rotateLeft = () => {
    const next = (heading - 30 + 360) % 360;
    setHeading(next);
    if (onUpdateHeading) onUpdateHeading(next);
  };

  const rotateRight = () => {
    const next = (heading + 30) % 360;
    setHeading(next);
    if (onUpdateHeading) onUpdateHeading(next);
  };

  const pitchUp = () => setPitch((p) => Math.min(45, p + 10));
  const pitchDown = () => setPitch((p) => Math.max(-45, p - 10));

  // Google Street View Embed / Map URL with high-zoom street imagery
  const getStreetEmbedUrl = () => {
    return `https://maps.google.com/maps?q=${coords.latitude},${coords.longitude}&z=19&t=k&output=embed`;
  };

  const openExternalStreetView = () => {
    window.open(
      `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${coords.latitude},${coords.longitude}&heading=${heading}&pitch=${pitch}&fov=${fov}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div
      id="setlite-street-view"
      className={`bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden flex flex-col space-y-4 p-4 ${
        isFullscreen ? 'fixed inset-4 z-50 shadow-2xl bg-slate-950' : ''
      }`}
    >
      {/* Header control bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Eye className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-slate-100">Street-Level 360° Zoom View</h3>
              <span className="px-2 py-0.5 rounded text-xs font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Ground Telemetry
              </span>
            </div>
            <p className="text-xs text-slate-400">High-resolution street visualizer triggered by maximum zoom</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onReturnToMap && (
            <button
              onClick={onReturnToMap}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              Return to Aerial Map
            </button>
          )}

          <button
            onClick={openExternalStreetView}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 border border-emerald-500/30 transition-all flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
            Google Street View 360°
          </button>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Street View Body */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Interactive Street Panorama Viewport */}
        <div className="lg:col-span-2 relative bg-slate-950 rounded-xl border border-slate-800 overflow-hidden min-h-[400px] flex flex-col items-center justify-center">
          <iframe
            title="Google Street View Perspective"
            src={getStreetEmbedUrl()}
            className="w-full h-full min-h-[400px] border-0 filter contrast-110 saturate-105"
            loading="lazy"
          />

          {/* 360 Panoramic Compass & Pan Controller */}
          <div className="absolute top-4 right-4 bg-slate-950/85 backdrop-blur-md border border-slate-800 rounded-xl p-3 shadow-2xl flex flex-col items-center gap-2 z-10">
            <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-emerald-400" />
              <span>Bearing: {heading}°</span>
            </div>

            <div className="grid grid-cols-3 gap-1">
              <div />
              <button
                onClick={pitchUp}
                className="p-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 rounded text-xs"
                title="Pitch Up"
              >
                ▲
              </button>
              <div />

              <button
                onClick={rotateLeft}
                className="p-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 rounded text-xs"
                title="Rotate Left 30°"
              >
                ◀
              </button>
              <button
                onClick={() => {
                  setHeading(42);
                  setPitch(0);
                }}
                className="p-2 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded text-xs font-mono"
                title="Reset Bearing"
              >
                N
              </button>
              <button
                onClick={rotateRight}
                className="p-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 rounded text-xs"
                title="Rotate Right 30°"
              >
                ▶
              </button>

              <div />
              <button
                onClick={pitchDown}
                className="p-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 rounded text-xs"
                title="Pitch Down"
              >
                ▼
              </button>
              <div />
            </div>
          </div>

          {/* Street Overlay Label */}
          <div className="absolute bottom-4 left-4 bg-slate-950/90 backdrop-blur-md border border-slate-800 rounded-lg p-3 max-w-md shadow-2xl z-10">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
              <MapPin className="w-4 h-4" />
              <span>{streetViewData.address}</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-mono">
              {coords.latitude.toFixed(6)}° N, {coords.longitude.toFixed(6)}° W • Elevation: {coords.altitude || 18}m
            </p>
          </div>
        </div>

        {/* Nearby Street POIs & Landmarks */}
        <div className="space-y-4 flex flex-col">
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="text-xs font-semibold text-slate-300 pb-2 border-b border-slate-800 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Building className="w-4 h-4 text-emerald-400" />
                Nearby Street Landmarks & POIs
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Radius &lt; 500m</span>
            </div>

            <div className="space-y-2">
              {streetViewData.nearbyPOIs.map((poi, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80 flex items-center justify-between text-xs hover:border-emerald-500/30 transition-all"
                >
                  <div>
                    <div className="font-medium text-slate-200">{poi.name}</div>
                    <div className="text-[10px] text-slate-400">{poi.type}</div>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                    {poi.distanceM}m
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-2.5 text-xs text-slate-400">
            <div className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Footprints className="w-4 h-4 text-cyan-400" />
              <span>Street Geocoding Data</span>
            </div>
            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              <div>District: <strong className="text-slate-200">{streetViewData.district}</strong></div>
              <div>Postal: <strong className="text-slate-200">{streetViewData.postal}</strong></div>
              <div>City: <strong className="text-slate-200">{streetViewData.city}</strong></div>
              <div>Country: <strong className="text-slate-200">{streetViewData.country}</strong></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
