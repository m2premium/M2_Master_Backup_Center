import React, { useState, useEffect, useRef } from 'react';
import {
  Compass,
  Eye,
  Globe,
  Info,
  Maximize2,
  Minimize2,
  Navigation,
  Pause,
  Play,
  Radio,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Satellite,
  Search,
  Sparkles,
  Zap,
  Sliders,
} from 'lucide-react';
import { GeoCoordinates, SatelliteNode } from '../../types/setlite';

interface Setlite3DGlobeViewProps {
  coords: GeoCoordinates;
  satellites: SatelliteNode[];
  onSelectSatellite?: (sat: SatelliteNode) => void;
}

export const Setlite3DGlobeView: React.FC<Setlite3DGlobeViewProps> = ({
  coords,
  satellites,
  onSelectSatellite,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedSat, setSelectedSat] = useState<SatelliteNode | null>(satellites[0] || null);
  const [constellationFilter, setConstellationFilter] = useState<string>('ALL');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'3D-GLOBE' | 'POLAR-SKYPLOT'>('3D-GLOBE');
  const [rotationAngle, setRotationAngle] = useState<{ pitch: number; yaw: number }>({
    pitch: 0.35,
    yaw: 0.75,
  });
  const [zoom, setZoom] = useState<number>(1);
  const isDragging = useRef<boolean>(false);
  const lastMousePos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // 3D Canvas Rendering Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    const render = () => {
      if (isPlaying) {
        time += 0.008 * speedMultiplier;
      }

      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;
      const globeRadius = Math.min(width, height) * 0.28 * zoom;

      // Clear Canvas with deep space gradient
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, width, height);

      // Starfield background
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 60; i++) {
        const sx = ((i * 137.5) % width);
        const sy = ((i * 249.7) % height);
        const size = (i % 3 === 0 ? 1.5 : 0.8);
        const opacity = 0.3 + 0.5 * Math.sin(time + i);
        ctx.globalAlpha = opacity;
        ctx.fillRect(sx, sy, size, size);
      }
      ctx.globalAlpha = 1;

      if (viewMode === '3D-GLOBE') {
        // 1. Atmosphere Glow behind Earth
        const atmosGrad = ctx.createRadialGradient(
          centerX,
          centerY,
          globeRadius * 0.85,
          centerX,
          centerY,
          globeRadius * 1.35
        );
        atmosGrad.addColorStop(0, 'rgba(6, 182, 212, 0.2)');
        atmosGrad.addColorStop(0.5, 'rgba(14, 165, 233, 0.08)');
        atmosGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = atmosGrad;
        ctx.beginPath();
        ctx.arc(centerX, centerY, globeRadius * 1.35, 0, Math.PI * 2);
        ctx.fill();

        // 2. Earth Sphere Body
        const earthGrad = ctx.createRadialGradient(
          centerX - globeRadius * 0.35,
          centerY - globeRadius * 0.35,
          globeRadius * 0.1,
          centerX,
          centerY,
          globeRadius
        );
        earthGrad.addColorStop(0, '#1e293b');
        earthGrad.addColorStop(0.5, '#0f172a');
        earthGrad.addColorStop(1, '#020617');
        ctx.fillStyle = earthGrad;
        ctx.beginPath();
        ctx.arc(centerX, centerY, globeRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // 3. 3D Wireframe Longitude & Latitude Meridians
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
        ctx.lineWidth = 1;

        // Latitude circles
        for (let lat = -60; lat <= 60; lat += 30) {
          const latRad = (lat * Math.PI) / 180;
          const r = globeRadius * Math.cos(latRad);
          const y = centerY + globeRadius * Math.sin(latRad) * Math.cos(rotationAngle.pitch);
          ctx.beginPath();
          ctx.ellipse(
            centerX,
            y,
            r,
            r * Math.sin(rotationAngle.pitch),
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }

        // Longitude ellipses
        for (let lng = 0; lng < 180; lng += 30) {
          const currentYaw = rotationAngle.yaw + (lng * Math.PI) / 180 + (isPlaying ? time * 0.1 : 0);
          ctx.beginPath();
          ctx.ellipse(
            centerX,
            centerY,
            globeRadius * Math.abs(Math.cos(currentYaw)),
            globeRadius,
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }

        // 4. User GPS Position Marker on Earth Surface
        const userLatRad = (coords.latitude * Math.PI) / 180;
        const userLngRad = (coords.longitude * Math.PI) / 180 + rotationAngle.yaw + (isPlaying ? time * 0.1 : 0);

        const ux = centerX + globeRadius * Math.cos(userLatRad) * Math.sin(userLngRad);
        const uy = centerY - globeRadius * Math.sin(userLatRad) * Math.cos(rotationAngle.pitch);
        const userIsFront = Math.cos(userLatRad) * Math.cos(userLngRad) > -0.2;

        if (userIsFront) {
          // Pulse beacon
          ctx.beginPath();
          ctx.arc(ux, uy, 12 + 4 * Math.sin(time * 3), 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(ux, uy, 4, 0, Math.PI * 2);
          ctx.fillStyle = '#10b981';
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // User Label
          ctx.fillStyle = '#10b981';
          ctx.font = '10px monospace';
          ctx.fillText('YOU (GPS)', ux + 8, uy - 6);
        }

        // 5. Draw Orbiting Satellites in 3D Space
        const filteredSats = satellites.filter(
          (s) => constellationFilter === 'ALL' || s.constellation === constellationFilter
        );

        filteredSats.forEach((sat, idx) => {
          const orbitRadius = globeRadius * (1.3 + (idx % 4) * 0.18);
          const satTime = time * (0.8 + (idx % 3) * 0.2) + (idx * Math.PI) / 4;
          const satInclination = ((sat.inclinationDeg || 55) * Math.PI) / 180;

          // 3D Orbital ellipse ring
          ctx.strokeStyle =
            sat.constellation === 'Starlink'
              ? 'rgba(168, 85, 247, 0.15)'
              : sat.constellation === 'Galileo'
              ? 'rgba(59, 130, 246, 0.2)'
              : sat.constellation === 'GLONASS'
              ? 'rgba(239, 68, 68, 0.15)'
              : 'rgba(6, 182, 212, 0.2)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(
            centerX,
            centerY,
            orbitRadius,
            orbitRadius * Math.sin(satInclination * 0.7),
            satInclination * 0.3,
            0,
            Math.PI * 2
          );
          ctx.stroke();

          // Satellite Position in 3D Space
          const sx = centerX + orbitRadius * Math.cos(satTime);
          const sy = centerY + orbitRadius * Math.sin(satTime) * Math.sin(satInclination * 0.7);
          const satIsFront = Math.sin(satTime) > -0.5;

          // Draw Ground-to-Satellite Communication Laser Link if in view of user
          if (userIsFront && sat.inViewOfUser) {
            ctx.beginPath();
            ctx.moveTo(ux, uy);
            ctx.lineTo(sx, sy);
            ctx.strokeStyle =
              selectedSat?.id === sat.id
                ? 'rgba(6, 182, 212, 0.8)'
                : 'rgba(16, 185, 129, 0.25)';
            ctx.setLineDash([3, 3]);
            ctx.lineWidth = selectedSat?.id === sat.id ? 2 : 1;
            ctx.stroke();
            ctx.setLineDash([]);
          }

          // Satellite Icon / Marker
          ctx.beginPath();
          ctx.arc(sx, sy, selectedSat?.id === sat.id ? 6 : 4, 0, Math.PI * 2);

          const satColor =
            sat.constellation === 'GPS'
              ? '#06b6d4'
              : sat.constellation === 'Galileo'
              ? '#3b82f6'
              : sat.constellation === 'GLONASS'
              ? '#ef4444'
              : sat.constellation === 'Starlink'
              ? '#a855f7'
              : '#f59e0b';

          ctx.fillStyle = satColor;
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.stroke();

          // Satellite Label
          ctx.fillStyle = selectedSat?.id === sat.id ? '#ffffff' : satColor;
          ctx.font = '9px monospace';
          ctx.fillText(`${sat.prn}`, sx + 6, sy - 4);
        });
      } else {
        // Polar Skyplot 2D Radar View
        const radarRadius = Math.min(width, height) * 0.38;

        // Concentric elevation circles (0°, 30°, 60°, 90°)
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.3)';
        ctx.lineWidth = 1;
        [0.33, 0.66, 1.0].forEach((ratio, idx) => {
          ctx.beginPath();
          ctx.arc(centerX, centerY, radarRadius * ratio, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = 'rgba(148, 163, 184, 0.6)';
          ctx.font = '9px monospace';
          const label = idx === 0 ? '60°' : idx === 1 ? '30°' : '0° Elev';
          ctx.fillText(label, centerX + 4, centerY - radarRadius * ratio + 10);
        });

        // Azimuth Crosshair axes (N, S, E, W)
        ctx.beginPath();
        ctx.moveTo(centerX - radarRadius, centerY);
        ctx.lineTo(centerX + radarRadius, centerY);
        ctx.moveTo(centerX, centerY - radarRadius);
        ctx.lineTo(centerX, centerY + radarRadius);
        ctx.stroke();

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('N', centerX - 4, centerY - radarRadius - 8);
        ctx.fillText('S', centerX - 4, centerY + radarRadius + 16);
        ctx.fillText('E', centerX + radarRadius + 8, centerY + 4);
        ctx.fillText('W', centerX - radarRadius - 18, centerY + 4);

        // Satellites on Polar Plane
        satellites.forEach((sat) => {
          const elevFactor = (90 - sat.elevation) / 90;
          const azRad = ((sat.azimuth - 90) * Math.PI) / 180;
          const px = centerX + radarRadius * elevFactor * Math.cos(azRad);
          const py = centerY + radarRadius * elevFactor * Math.sin(azRad);

          ctx.beginPath();
          ctx.arc(px, py, selectedSat?.id === sat.id ? 7 : 5, 0, Math.PI * 2);
          ctx.fillStyle = sat.inViewOfUser ? '#10b981' : '#64748b';
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = '9px monospace';
          ctx.fillText(sat.prn, px + 7, py - 4);
        });
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [coords, satellites, selectedSat, constellationFilter, isPlaying, speedMultiplier, viewMode, rotationAngle, zoom]);

  // Mouse drag handlers for 3D globe rotation
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDragging.current = true;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging.current) return;
    const deltaX = e.clientX - lastMousePos.current.x;
    const deltaY = e.clientY - lastMousePos.current.y;
    lastMousePos.current = { x: e.clientX, y: e.clientY };

    setRotationAngle((prev) => ({
      pitch: Math.max(-1.2, Math.min(1.2, prev.pitch + deltaY * 0.006)),
      yaw: prev.yaw + deltaX * 0.008,
    }));
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  return (
    <div id="setlite-3d-globe-container" className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden flex flex-col space-y-4 p-4">
      {/* 3D View Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Globe className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-100">3D Satellite Constellation & GPS Sphere</h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                WebGL/Canvas3D
              </span>
            </div>
            <p className="text-xs text-slate-400">Interactive orbiting GPS, Galileo, GLONASS, BeiDou & Starlink nodes</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs">
            <button
              onClick={() => setViewMode('3D-GLOBE')}
              className={`px-3 py-1 rounded font-medium transition-all ${
                viewMode === '3D-GLOBE'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              3D Globe Orbit
            </button>
            <button
              onClick={() => setViewMode('POLAR-SKYPLOT')}
              className={`px-3 py-1 rounded font-medium transition-all ${
                viewMode === 'POLAR-SKYPLOT'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Polar Skyplot (Az/El)
            </button>
          </div>

          {/* Play/Pause Orbit Animation */}
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
            title={isPlaying ? 'Pause Simulation' : 'Resume Simulation'}
          >
            {isPlaying ? <Pause className="w-4 h-4 text-amber-400" /> : <Play className="w-4 h-4 text-emerald-400" />}
          </button>

          {/* Speed Multiplier */}
          <button
            onClick={() => setSpeedMultiplier((prev) => (prev === 1 ? 5 : prev === 5 ? 20 : 1))}
            className="px-2 py-1 rounded-lg text-xs font-mono bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700"
          >
            {speedMultiplier}x Speed
          </button>
        </div>
      </div>

      {/* Main 3D Canvas & Constellation Inspector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 3D Interactive Canvas */}
        <div className="lg:col-span-2 relative bg-slate-950 rounded-xl border border-slate-800 overflow-hidden flex flex-col items-center justify-center min-h-[420px]">
          <canvas
            ref={canvasRef}
            width={720}
            height={440}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className="w-full h-full cursor-grab active:cursor-grabbing"
          />

          {/* Overlay Helper Text */}
          <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded text-[11px] font-mono text-slate-400 border border-slate-800/80 pointer-events-none">
            Drag to 3D Orbit • Pitch: {(rotationAngle.pitch * (180 / Math.PI)).toFixed(0)}° • Yaw: {(rotationAngle.yaw * (180 / Math.PI)).toFixed(0)}°
          </div>

          {/* Constellation Filter Pills */}
          <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5 z-10">
            {['ALL', 'GPS', 'Galileo', 'GLONASS', 'BeiDou', 'Starlink'].map((constName) => (
              <button
                key={constName}
                onClick={() => setConstellationFilter(constName)}
                className={`px-2 py-0.5 rounded text-[10px] font-medium transition-all ${
                  constellationFilter === constName
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                    : 'bg-slate-900/90 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {constName}
              </button>
            ))}
          </div>

          {/* Zoom Buttons Overlay */}
          <div className="absolute bottom-3 right-3 flex gap-1 z-10">
            <button
              onClick={() => setZoom((prev) => Math.min(2.0, prev + 0.2))}
              className="px-2 py-1 bg-slate-900/90 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded text-xs"
            >
              +
            </button>
            <button
              onClick={() => setZoom((prev) => Math.max(0.6, prev - 0.2))}
              className="px-2 py-1 bg-slate-900/90 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded text-xs"
            >
              -
            </button>
            <button
              onClick={() => {
                setRotationAngle({ pitch: 0.35, yaw: 0.75 });
                setZoom(1);
              }}
              className="px-2 py-1 bg-slate-900/90 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded text-xs"
              title="Reset 3D Camera"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Selected Satellite Telemetry & Constellation Fleet list */}
        <div className="space-y-4 flex flex-col justify-between">
          {/* Active Satellite Card */}
          {selectedSat ? (
            <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Satellite className="w-4 h-4 text-cyan-400" />
                  <span className="font-semibold text-slate-200 text-xs">{selectedSat.name}</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
                  {selectedSat.prn}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="bg-slate-900/60 p-2 rounded border border-slate-800/80">
                  <span className="text-slate-500 text-[10px] block">NORAD ID</span>
                  <span className="text-slate-200 font-bold">{selectedSat.noradId}</span>
                </div>
                <div className="bg-slate-900/60 p-2 rounded border border-slate-800/80">
                  <span className="text-slate-500 text-[10px] block">CONSTELLATION</span>
                  <span className="text-cyan-300 font-bold">{selectedSat.constellation}</span>
                </div>
                <div className="bg-slate-900/60 p-2 rounded border border-slate-800/80">
                  <span className="text-slate-500 text-[10px] block">ELEVATION / AZIMUTH</span>
                  <span className="text-emerald-400 font-bold">{selectedSat.elevation.toFixed(1)}° / {selectedSat.azimuth.toFixed(1)}°</span>
                </div>
                <div className="bg-slate-900/60 p-2 rounded border border-slate-800/80">
                  <span className="text-slate-500 text-[10px] block">ALTITUDE / VELOCITY</span>
                  <span className="text-amber-300 font-bold">{selectedSat.altitudeKm.toLocaleString()} km ({selectedSat.velocityKmS} km/s)</span>
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Carrier SNR:</span>
                  <span className="text-emerald-400 font-mono font-bold">{selectedSat.signalStrengthDbf} dB-Hz</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full rounded-full"
                    style={{ width: `${(selectedSat.signalStrengthDbf / 60) * 100}%` }}
                  />
                </div>
              </div>

              <p className="text-[10px] text-slate-400 italic">Frequency: {selectedSat.frequencyBand}</p>
            </div>
          ) : (
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center text-xs text-slate-500">
              Select a satellite node from the 3D globe or fleet list below.
            </div>
          )}

          {/* Quick Satellite List */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex-1 flex flex-col">
            <div className="text-xs font-semibold text-slate-300 mb-2 flex items-center justify-between">
              <span>Overhead Constellation Nodes ({satellites.length})</span>
              <span className="text-[10px] text-emerald-400">Active Locked</span>
            </div>

            <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
              {satellites.map((sat) => (
                <button
                  key={sat.id}
                  onClick={() => {
                    setSelectedSat(sat);
                    if (onSelectSatellite) onSelectSatellite(sat);
                  }}
                  className={`w-full text-left p-2 rounded-lg text-xs font-mono flex items-center justify-between border transition-all ${
                    selectedSat?.id === sat.id
                      ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
                      : 'bg-slate-900/50 text-slate-300 border-slate-800/80 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="font-bold">{sat.prn}</span>
                    <span className="text-slate-400 text-[11px] truncate">({sat.constellation})</span>
                  </div>
                  <span className="text-[10px] text-slate-400">{sat.elevation.toFixed(0)}° Elev</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
