// src/components/setlite/SetliteGlobe3DView.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
  Satellite,
  Globe,
  RotateCw,
  Eye,
  Sliders,
  Sparkles,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Navigation,
} from 'lucide-react';
import { SetliteSatellite, SetliteLocationData } from '../../types/setliteTypes';

interface SetliteGlobe3DViewProps {
  satellites: SetliteSatellite[];
  location: SetliteLocationData;
}

export const SetliteGlobe3DView: React.FC<SetliteGlobe3DViewProps> = ({
  satellites,
  location,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedConstellation, setSelectedConstellation] = useState<string>('ALL');
  const [isAutoRotating, setIsAutoRotating] = useState<boolean>(true);
  const [showOrbitTracks, setShowOrbitTracks] = useState<boolean>(true);
  const [showLaserLinks, setShowLaserLinks] = useState<boolean>(true);
  const [zoomScale, setZoomScale] = useState<number>(1.0);
  const [rotationAngle, setRotationAngle] = useState<{ x: number; y: number }>({ x: 0.35, y: 0.0 });
  const isDraggingRef = useRef<boolean>(false);
  const lastMousePosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const filteredSatellites =
    selectedConstellation === 'ALL'
      ? satellites
      : satellites.filter((s) => s.constellation === selectedConstellation);

  // Mouse drag to rotate 3D Earth
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
    setIsAutoRotating(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastMousePosRef.current.x;
    const dy = e.clientY - lastMousePosRef.current.y;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };

    setRotationAngle((prev) => ({
      x: Math.max(-1.2, Math.min(1.2, prev.x + dy * 0.005)),
      y: prev.y + dx * 0.005,
    }));
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  // 3D Canvas Rendering Engine
  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let autoTick = rotationAngle.y;

    const render = () => {
      if (isAutoRotating) {
        autoTick += 0.003;
      } else {
        autoTick = rotationAngle.y;
      }

      const width = canvas.width;
      const height = canvas.height;
      const cx = width / 2;
      const cy = height / 2;
      const globeRadius = Math.min(width, height) * 0.24 * zoomScale;

      ctx.fillStyle = '#030908';
      ctx.fillRect(0, 0, width, height);

      // Starfield background
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      for (let i = 0; i < 40; i++) {
        const sx = ((i * 137.5) % width);
        const sy = ((i * 243.1) % height);
        ctx.fillRect(sx, sy, 1.2, 1.2);
      }

      // Earth Atmospheric Outer Glow
      const atmosGrad = ctx.createRadialGradient(cx, cy, globeRadius * 0.85, cx, cy, globeRadius * 1.35);
      atmosGrad.addColorStop(0, 'rgba(32, 230, 178, 0.25)');
      atmosGrad.addColorStop(0.5, 'rgba(32, 230, 178, 0.08)');
      atmosGrad.addColorStop(1, 'rgba(32, 230, 178, 0)');
      ctx.fillStyle = atmosGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, globeRadius * 1.35, 0, Math.PI * 2);
      ctx.fill();

      // Earth Globe Sphere Base
      const globeGrad = ctx.createRadialGradient(
        cx - globeRadius * 0.35,
        cy - globeRadius * 0.35,
        globeRadius * 0.1,
        cx,
        cy,
        globeRadius
      );
      globeGrad.addColorStop(0, '#103934');
      globeGrad.addColorStop(0.6, '#071f1c');
      globeGrad.addColorStop(1, '#020b0a');

      ctx.beginPath();
      ctx.arc(cx, cy, globeRadius, 0, Math.PI * 2);
      ctx.fillStyle = globeGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(99, 242, 201, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Latitude Parallels
      const rotX = rotationAngle.x;
      const rotY = autoTick;

      for (let lat = -60; lat <= 60; lat += 30) {
        const latRad = (lat * Math.PI) / 180;
        const rLat = globeRadius * Math.cos(latRad);
        const yLat = cy - globeRadius * Math.sin(latRad) * Math.cos(rotX);

        ctx.strokeStyle = 'rgba(99, 242, 201, 0.12)';
        ctx.beginPath();
        ctx.ellipse(cx, yLat, rLat, rLat * Math.sin(rotX) * 0.5 + 2, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Longitude Meridians
      for (let lng = 0; lng < 360; lng += 45) {
        const lngRad = ((lng * Math.PI) / 180) + rotY;
        const xOffset = Math.sin(lngRad) * globeRadius;
        const zOffset = Math.cos(lngRad);

        if (zOffset > 0) {
          ctx.strokeStyle = 'rgba(99, 242, 201, 0.15)';
          ctx.beginPath();
          ctx.ellipse(cx, cy, Math.abs(xOffset), globeRadius, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // User Ground Station Location Beacon
      const userLatRad = (location.latitude * Math.PI) / 180;
      const userLngRad = ((location.longitude * Math.PI) / 180) + rotY;

      const userX3D = globeRadius * Math.cos(userLatRad) * Math.sin(userLngRad);
      const userY3D = -globeRadius * Math.sin(userLatRad) * Math.cos(rotX);
      const userZ3D = Math.cos(userLatRad) * Math.cos(userLngRad);

      const userScreenX = cx + userX3D;
      const userScreenY = cy + userY3D;

      if (userZ3D > -0.2) {
        // Ground Station Pulse Ring
        ctx.beginPath();
        ctx.arc(userScreenX, userScreenY, 8 + Math.sin(autoTick * 4) * 3, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(32, 230, 178, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Pin center
        ctx.beginPath();
        ctx.arc(userScreenX, userScreenY, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#20E6B2';
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('YOU (GPS BEACON)', userScreenX + 10, userScreenY - 6);
      }

      // 3D Satellites & Orbital Trajectories
      filteredSatellites.forEach((sat, idx) => {
        const orbitRadius =
          sat.orbitType === 'LEO'
            ? globeRadius * 1.35
            : globeRadius * (1.8 + (idx % 3) * 0.15);

        const incRad = (sat.inclinationDeg * Math.PI) / 180;
        const meanAngle = ((sat.meanAnomalyDeg + sat.raanDeg) * Math.PI) / 180 + autoTick * (sat.orbitType === 'LEO' ? 2.5 : 1.0);

        // Orbital Plane Ellipse Track
        if (showOrbitTracks) {
          ctx.strokeStyle = 'rgba(99, 242, 201, 0.1)';
          ctx.beginPath();
          ctx.ellipse(cx, cy, orbitRadius, orbitRadius * Math.cos(incRad * 0.7), incRad * 0.3, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 3D Satellite Position
        const satX = cx + orbitRadius * Math.cos(meanAngle);
        const satY = cy + orbitRadius * Math.sin(meanAngle) * Math.sin(incRad + rotX);
        const satZ = Math.sin(meanAngle) * Math.cos(incRad);

        // Satellite Colors
        let satColor = '#20E6B2';
        if (sat.constellation === 'GALILEO') satColor = '#38BDF8';
        if (sat.constellation === 'GLONASS') satColor = '#F472B6';
        if (sat.constellation === 'BEIDOU') satColor = '#FBBF24';
        if (sat.constellation === 'STARLINK') satColor = '#A78BFA';
        if (sat.constellation === 'ISS') satColor = '#34D399';

        // Laser Tracking Link from Ground Station to Locked Satellites
        if (showLaserLinks && sat.isLocked && userZ3D > -0.2) {
          ctx.strokeStyle = `${satColor}44`;
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(userScreenX, userScreenY);
          ctx.lineTo(satX, satY);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Satellite Solar Array / Dot Icon
        ctx.beginPath();
        ctx.arc(satX, satY, 5, 0, Math.PI * 2);
        ctx.fillStyle = satColor;
        ctx.shadowColor = satColor;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Label
        ctx.fillStyle = '#E2E8F0';
        ctx.font = 'bold 9px monospace';
        ctx.fillText(`${sat.constellation} ${sat.prn > 0 ? sat.prn : 'ISS'}`, satX + 8, satY + 3);
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [
    filteredSatellites,
    location,
    isAutoRotating,
    showOrbitTracks,
    showLaserLinks,
    zoomScale,
    rotationAngle,
  ]);

  return (
    <div className="rounded-3xl border border-[rgba(99,242,201,0.25)] bg-[#071313]/90 backdrop-blur-xl p-5 sm:p-6 shadow-2xl space-y-5">
      {/* Header & 3D Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-[#20E6B2]/15 border border-[#20E6B2]/40 flex items-center justify-center text-[#20E6B2]">
            <Satellite className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span>3D Earth & Satellite Constellations</span>
              <span className="px-2 py-0.5 rounded-full bg-[#20E6B2]/15 border border-[#20E6B2]/40 text-[#20E6B2] font-mono text-[10px] font-bold">
                REAL-TIME KEPLER ORBITS
              </span>
            </h2>
            <p className="text-xs text-[#9BB9B1]">Interactive 3D geospatial sphere with MEO/LEO orbital vectors and ground station line-of-sight</p>
          </div>
        </div>

        {/* View Controls */}
        <div className="flex items-center gap-2 flex-wrap font-mono text-xs">
          <button
            type="button"
            onClick={() => setIsAutoRotating((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer ${
              isAutoRotating
                ? 'bg-[#20E6B2]/20 border-[#20E6B2] text-[#20E6B2]'
                : 'bg-slate-900 border-slate-700 text-slate-300'
            }`}
          >
            <RotateCw className={`w-3.5 h-3.5 ${isAutoRotating ? 'animate-spin' : ''}`} />
            <span>{isAutoRotating ? 'Auto-Rotate ON' : 'Rotate Paused'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowOrbitTracks((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
              showOrbitTracks ? 'bg-cyan-950 border-cyan-500/50 text-cyan-300' : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
          >
            Orbits
          </button>

          <button
            type="button"
            onClick={() => setShowLaserLinks((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
              showLaserLinks ? 'bg-emerald-950 border-emerald-500/50 text-emerald-300' : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
          >
            Laser Links
          </button>

          <div className="flex items-center gap-1 bg-[#091b19] border border-slate-800 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setZoomScale((z) => Math.min(z + 0.2, 1.8))}
              className="p-1.5 rounded-lg text-[#20E6B2] hover:bg-[#0e2c28] cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoomScale((z) => Math.max(z - 0.2, 0.6))}
              className="p-1.5 rounded-lg text-[#20E6B2] hover:bg-[#0e2c28] cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 3D Canvas Stage */}
      <div className="relative rounded-2xl overflow-hidden border border-[rgba(99,242,201,0.25)] bg-[#030908] h-[480px] sm:h-[540px] shadow-2xl flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={900}
          height={540}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          className="w-full h-full cursor-grab active:cursor-grabbing"
        />

        {/* Floating Top-Right Orbital Mechanics HUD */}
        <div className="absolute top-4 right-4 p-3 rounded-2xl bg-[#071313]/90 backdrop-blur-md border border-[rgba(99,242,201,0.25)] font-mono text-xs space-y-1.5">
          <div className="text-[#20E6B2] font-bold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#20E6B2]" />
            <span>ORBITAL TELEMETRY</span>
          </div>
          <div className="text-[11px] text-slate-300">
            <div>GPS Constellation: 31 active (20,200 km)</div>
            <div>Galileo FOC: 24 active (23,222 km)</div>
            <div>ISS Altitude: 418 km (LEO 7.66 km/s)</div>
          </div>
        </div>

        {/* Bottom Hint */}
        <div className="absolute bottom-4 left-4 font-mono text-[11px] bg-[#071313]/90 border border-[rgba(99,242,201,0.2)] px-3 py-1.5 rounded-xl text-[#9BB9B1]">
          <span>Click and drag to pitch/rotate 3D Earth • Scroll or use buttons to zoom</span>
        </div>
      </div>
    </div>
  );
};
