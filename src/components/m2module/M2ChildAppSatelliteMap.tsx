// src/components/m2module/M2ChildAppSatelliteMap.tsx
// M2-CMD-FATHER-TRACKING-DASHBOARD-UPGRADE-008
// Interactive Satellite Location View for each Child App monitoring card.
// Strictly enforces privacy & telemetry states:
// - LIVE LOCATION
// - LAST KNOWN LOCATION (explicitly distinguished from live)
// - LOCATION UNAVAILABLE (zero fabricated coordinates)
// - PERMISSION REVOKED (zero coordinates / withheld telemetry)

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Crosshair,
  ExternalLink,
  Lock,
  MapPinOff,
  Radio,
  Satellite,
  ShieldAlert,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ChildAppSatelliteLocationSummary } from '../../types/m2UniversalChildTrackingTypes';

interface M2ChildAppSatelliteMapProps {
  location: ChildAppSatelliteLocationSummary;
  appName: string;
  compact?: boolean;
}

function clampZoom(z: number): number {
  return Math.max(3, Math.min(19, z));
}

export const M2ChildAppSatelliteMap: React.FC<M2ChildAppSatelliteMapProps> = ({
  location,
  appName,
  compact = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [zoom, setZoom] = useState<number>(14);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; origX: number; origY: number } | null>(null);

  const hasValidCoordinates =
    typeof location.latitude === 'number' &&
    typeof location.longitude === 'number' &&
    (location.locationStatus === 'LIVE LOCATION' ||
      location.locationStatus === 'LAST KNOWN LOCATION');

  const isLive = location.locationStatus === 'LIVE LOCATION';
  const isRevoked = location.locationStatus === 'PERMISSION REVOKED';

  // Reset pan when coordinates change
  useEffect(() => {
    setPanOffset({ x: 0, y: 0 });
  }, [location.latitude, location.longitude]);

  const scaleLabel = useMemo(() => {
    const metersAtZ14 = 500;
    const scaled = Math.round(metersAtZ14 * Math.pow(2, 14 - zoom));
    if (scaled >= 1000) return `${(scaled / 1000).toFixed(scaled >= 10000 ? 0 : 1)} km`;
    return `${Math.max(10, scaled)} m`;
  }, [zoom]);

  // Draw deterministic orbital satellite imagery grid, terrain contours, accuracy ring & target pin
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Deep orbital satellite imagery base gradient
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.78);
    if (isRevoked) {
      bgGrad.addColorStop(0, '#1f1018');
      bgGrad.addColorStop(1, '#090d16');
    } else if (!hasValidCoordinates) {
      bgGrad.addColorStop(0, '#0f172a');
      bgGrad.addColorStop(1, '#060a13');
    } else {
      bgGrad.addColorStop(0, '#0c212b');
      bgGrad.addColorStop(0.55, '#091824');
      bgGrad.addColorStop(1, '#060c14');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Deterministic satellite land/sector blocks when authorized coords exist
    if (hasValidCoordinates && location.latitude !== null && location.longitude !== null) {
      const seed = Math.abs(Math.round(location.latitude * 10000 + location.longitude * 10000));
      const zoomScale = Math.pow(1.22, zoom - 12);
      const cx = w / 2 + panOffset.x;
      const cy = h / 2 + panOffset.y;

      // Subtle satellite sector patches & road arterials
      for (let i = 0; i < 18; i++) {
        const angle = ((seed * (i + 3)) % 360) * (Math.PI / 180);
        const dist = ((((seed >> (i % 8)) * 37 + i * 53) % 140) + 18) * zoomScale;
        const bx = cx + Math.cos(angle) * dist;
        const by = cy + Math.sin(angle) * dist;
        const bw = (28 + ((seed + i * 19) % 44)) * Math.min(1.8, zoomScale);
        const bh = (20 + ((seed + i * 29) % 36)) * Math.min(1.8, zoomScale);

        ctx.fillStyle = i % 3 === 0 ? 'rgba(16, 185, 129, 0.08)' : 'rgba(14, 165, 233, 0.07)';
        ctx.fillRect(bx - bw / 2, by - bh / 2, bw, bh);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx - bw / 2, by - bh / 2, bw, bh);
      }

      // Arterial vectors
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
      ctx.lineWidth = 1.25;
      for (let r = 0; r < 5; r++) {
        const yOff = ((seed % 60) - 30 + (r - 2) * 34) * Math.min(1.6, zoomScale);
        ctx.beginPath();
        ctx.moveTo(0, cy + yOff - 14);
        ctx.lineTo(w, cy + yOff + 18);
        ctx.stroke();

        const xOff = (((seed >> 2) % 70) - 35 + (r - 2) * 46) * Math.min(1.6, zoomScale);
        ctx.beginPath();
        ctx.moveTo(cx + xOff - 12, 0);
        ctx.lineTo(cx + xOff + 16, h);
        ctx.stroke();
      }
    }

    // Satellite graticule grid lines
    const gridSpacing = Math.max(20, Math.min(64, Math.round(32 * Math.pow(1.1, zoom - 12))));
    const offsetX = ((w / 2 + panOffset.x) % gridSpacing + gridSpacing) % gridSpacing;
    const offsetY = ((h / 2 + panOffset.y) % gridSpacing + gridSpacing) % gridSpacing;

    ctx.strokeStyle = isRevoked
      ? 'rgba(244, 63, 94, 0.12)'
      : 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    for (let x = offsetX; x < w; x += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = offsetY; y < h; y += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Target pin & accuracy circle ONLY when authorized coordinates exist
    if (hasValidCoordinates && location.latitude !== null && location.longitude !== null) {
      const px = w / 2 + panOffset.x;
      const py = h / 2 + panOffset.y;

      const accMeters = location.accuracyMeters ?? 15;
      const accuracyRadiusPx = Math.max(
        14,
        Math.min(72, (accMeters / 12) * Math.pow(1.22, zoom - 14) * 14)
      );

      // Accuracy perimeter
      ctx.beginPath();
      ctx.arc(px, py, accuracyRadiusPx, 0, Math.PI * 2);
      ctx.fillStyle = isLive ? 'rgba(34, 197, 94, 0.14)' : 'rgba(245, 158, 11, 0.14)';
      ctx.fill();
      ctx.strokeStyle = isLive ? 'rgba(74, 222, 128, 0.65)' : 'rgba(251, 191, 36, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Reticle crosshairs
      ctx.strokeStyle = isLive ? 'rgba(74, 222, 128, 0.45)' : 'rgba(251, 191, 36, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px - 18, py);
      ctx.lineTo(px + 18, py);
      ctx.moveTo(px, py - 18);
      ctx.lineTo(px, py + 18);
      ctx.stroke();

      // Center pin dot
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fillStyle = isLive ? '#22c55e' : '#f59e0b';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#020617';
      ctx.stroke();
    }
  }, [hasValidCoordinates, isLive, isRevoked, location.latitude, location.longitude, location.accuracyMeters, panOffset, zoom]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!hasValidCoordinates) return;
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      origX: panOffset.x,
      origY: panOffset.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!dragging || !dragStartRef.current) return;
    setPanOffset({
      x: Math.max(-160, Math.min(160, dragStartRef.current.origX + (e.clientX - dragStartRef.current.x))),
      y: Math.max(-110, Math.min(110, dragStartRef.current.origY + (e.clientY - dragStartRef.current.y))),
    });
  };

  const handleMouseUpOrLeave = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const externalSatelliteUrl =
    hasValidCoordinates && location.latitude !== null && location.longitude !== null
      ? `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}`
      : null;

  return (
    <div
      data-preserve-border="true"
      className="rounded-lg border border-slate-800 bg-slate-950 overflow-hidden"
    >
      {/* Satellite Viewport Header Bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-slate-900/90 border-b border-slate-800 text-[11px]">
        <div className="flex items-center gap-1.5 min-w-0">
          {isLive ? (
            <Radio className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          ) : isRevoked ? (
            <Lock className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          ) : (
            <Satellite className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          )}
          <span
            className={`font-semibold tracking-wide truncate ${
              isLive
                ? 'text-emerald-300'
                : isRevoked
                ? 'text-rose-300'
                : location.locationStatus === 'LAST KNOWN LOCATION'
                ? 'text-amber-300'
                : 'text-slate-400'
            }`}
          >
            {location.locationStatus}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0 font-mono text-[10px] text-slate-400">
          <span className="tabular-nums">Z{zoom}</span>
          <span>·</span>
          <span className="tabular-nums">{scaleLabel}</span>
          {externalSatelliteUrl && (
            <a
              href={externalSatelliteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1.5 text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-0.5"
              title={`Open ${appName} coordinates in external satellite map`}
            >
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>

      {/* Interactive Canvas Viewport */}
      <div className={`relative w-full ${compact ? 'h-24' : 'h-52'} bg-slate-950 select-none overflow-hidden`}>
        <canvas
          ref={canvasRef}
          width={480}
          height={compact ? 110 : 220}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          className={`w-full h-full block ${
            hasValidCoordinates
              ? dragging
                ? 'cursor-grabbing'
                : 'cursor-grab'
              : 'cursor-default'
          }`}
        />

        {/* Overlay when Telemetry is Unavailable or Permission Revoked */}
        {!hasValidCoordinates && (
          <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center pointer-events-none">
            <div
              className={`${compact ? 'w-7 h-7 mb-1' : 'w-9 h-9 mb-2'} rounded-full flex items-center justify-center border shrink-0 ${
                isRevoked
                  ? 'border-rose-500/40 bg-rose-950/60 text-rose-300'
                  : 'border-slate-700 bg-slate-900/90 text-slate-400'
              }`}
            >
              {isRevoked ? (
                <ShieldAlert className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
              ) : (
                <MapPinOff className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
              )}
            </div>
            <div
              className={`text-[11px] font-semibold leading-tight ${
                isRevoked ? 'text-rose-200' : 'text-slate-200'
              }`}
            >
              {location.locationStatus}
            </div>
            <p className="text-[10px] text-slate-400 max-w-xs mt-0.5 leading-snug line-clamp-1">
              {location.statusMessage}
            </p>
          </div>
        )}

        {/* Map Zoom & Recenter Controls */}
        {hasValidCoordinates && (
          <div className="absolute right-2 bottom-2 flex items-center gap-1 bg-slate-950/85 border border-slate-800 rounded-md p-0.5">
            <button
              type="button"
              onClick={() => setZoom((z) => clampZoom(z + 1))}
              className="p-1 text-slate-300 hover:text-cyan-300 hover:bg-slate-800 rounded cursor-pointer"
              title="Zoom In"
              aria-label={`Zoom in ${appName} map`}
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => clampZoom(z - 1))}
              className="p-1 text-slate-300 hover:text-cyan-300 hover:bg-slate-800 rounded cursor-pointer"
              title="Zoom Out"
              aria-label={`Zoom out ${appName} map`}
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setPanOffset({ x: 0, y: 0 });
                setZoom(14);
              }}
              className="p-1 text-slate-300 hover:text-emerald-300 hover:bg-slate-800 rounded cursor-pointer"
              title="Center on Pin"
              aria-label={`Recenter ${appName} map`}
            >
              <Crosshair className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Coordinates Overlay Pill-Free HUD */}
        {hasValidCoordinates && location.latitude !== null && location.longitude !== null && (
          <div className="absolute left-2 bottom-2 bg-slate-950/90 border border-slate-800 rounded-md px-2 py-1 text-[10px] font-mono tabular-nums text-slate-200">
            <span>{location.latitude.toFixed(5)}°, {location.longitude.toFixed(5)}°</span>
            {location.accuracyMeters !== null && (
              <span className="text-slate-400 ml-1.5">±{location.accuracyMeters.toFixed(1)}m</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
