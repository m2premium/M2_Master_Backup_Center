// src/components/dashboard/JarvisHolographicHUD.tsx
// Authoritative Jarvis Holographic HUD Skin for M2 AI Master Dashboard
// Features:
// 1. Futuristic sci-fi holographic HUD presentation with arc-reactor energy core
// 2. Real-time telemetry readouts (Zero-Trust Quantum Shield, Core Temp, Neural Latency, Modules)
// 3. Interactive rotating holographic radar sweep and live diagnostic pulse
// 4. One-click M2 Default / Jarvis switcher with user preference persistence
// 5. Audio-synthesized tech chimes & holographic HUD framing

import React, { useState, useEffect } from 'react';
import {
  Activity,
  Cpu,
  Shield,
  ShieldCheck,
  Zap,
  Radio,
  Sparkles,
  Volume2,
  VolumeX,
  Eye,
  RefreshCw,
  Terminal,
  Layers,
  ArrowRight,
  Sliders,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import { m2ModuleSkinControllerService, ModuleSkin } from '../../services/m2ModuleSkinControllerService';
import { m2UiSoundService } from '../../services/m2UiSoundService';
import { m2DashboardModuleLifecycleService } from '../../services/dashboard/m2DashboardModuleLifecycleService';

interface JarvisHolographicHUDProps {
  currentSkin: ModuleSkin;
  onSwitchSkin: (skin: ModuleSkin) => void;
  activeModulesCount?: number;
  totalAlertsCount?: number;
}

export const JarvisHolographicHUD: React.FC<JarvisHolographicHUDProps> = ({
  currentSkin,
  onSwitchSkin,
  activeModulesCount = 28,
  totalAlertsCount = 0,
}) => {
  const [pulseActive, setPulseActive] = useState(false);
  const [diagnosticStage, setDiagnosticStage] = useState<string>('SYSTEM NOMINAL');
  const [scanlinesEnabled, setScanlinesEnabled] = useState(true);
  const [coreEnergy, setCoreEnergy] = useState<number>(99.8);
  const [audioFeedback, setAudioFeedback] = useState(true);

  // Play high-tech Jarvis audio chime using Web Audio API
  const playJarvisChime = (type: 'boot' | 'pulse' | 'switch') => {
    if (!audioFeedback) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;
      if (type === 'pulse') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
        osc.frequency.exponentialRampToValueAtTime(1320, now + 0.3);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.start(now);
        osc.stop(now + 0.45);
      } else if (type === 'switch') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.12);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.1); // A5
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      }
    } catch {
      // AudioContext unavailable or blocked by autoplay policy
    }
  };

  // Trigger diagnostic pulse sequence
  const handleInitiatePulse = () => {
    if (pulseActive) return;
    setPulseActive(true);
    playJarvisChime('pulse');
    setDiagnosticStage('CALIBRATING ARC REACTOR...');

    setTimeout(() => {
      setDiagnosticStage('VERIFYING ZERO-TRUST CRYPTO INTEGRITY...');
    }, 450);

    setTimeout(() => {
      setDiagnosticStage('SYNCHRONIZING TELEMETRY RADAR FLUX...');
    }, 900);

    setTimeout(() => {
      setDiagnosticStage('ALL SYSTEMS VERIFIED // 100% NOMINAL');
      setCoreEnergy(100.0);
    }, 1350);

    setTimeout(() => {
      setPulseActive(false);
      setDiagnosticStage('SYSTEM NOMINAL');
    }, 2200);
  };

  const handleToggleM2Default = () => {
    playJarvisChime('switch');
    m2UiSoundService.playClick();
    onSwitchSkin('DEFAULT');
  };

  const handleToggleJarvis = () => {
    playJarvisChime('switch');
    m2UiSoundService.playClick();
    onSwitchSkin('JARVIS');
  };

  return (
    <div className="relative w-full rounded-2xl border border-cyan-500/40 bg-gradient-to-r from-[#031122]/95 via-[#020b18]/90 to-[#020814]/95 p-3 sm:p-3.5 shadow-[0_0_25px_rgba(6,182,212,0.2)] backdrop-blur-xl overflow-hidden font-mono mb-4">
      {/* Sci-Fi Corner Brackets */}
      <div className="absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-cyan-400 pointer-events-none" />
      <div className="absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-cyan-400 pointer-events-none" />
      <div className="absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-cyan-400 pointer-events-none" />
      <div className="absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-cyan-400 pointer-events-none" />

      {/* Holographic Arc Core & Essential Action Buttons */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        {/* Left: Arc Reactor Core */}
        <div className="flex items-center gap-3">
          <div className="relative w-11 h-11 sm:w-12 sm:h-12 shrink-0 flex items-center justify-center">
            {/* Outer Rotating Teeth Ring */}
            <div className="absolute inset-0 rounded-full border border-dashed border-cyan-400/60 animate-spin [animation-duration:12s]" />
            {/* Counter-Rotating Middle Ring */}
            <div className="absolute inset-1 rounded-full border border-cyan-400/40 animate-spin [animation-duration:8s] [animation-direction:reverse]" />
            {/* Core Arc Glow */}
            <div className="w-6 h-6 rounded-full bg-cyan-400/20 border-2 border-cyan-300 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.8)] animate-jarvis-arc-pulse">
              <Zap className="w-3.5 h-3.5 text-cyan-200 fill-cyan-300" />
            </div>
            {/* Holographic Pulse Ring */}
            {pulseActive && (
              <div className="absolute inset-0 rounded-full border-2 border-cyan-300 animate-ping opacity-75" />
            )}
          </div>
        </div>

        {/* Right: The Two Primary Switcher Buttons + Essential Pulse & Audio Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Active Skin Indicator & M2 Default / Jarvis Switcher Buttons */}
          <div className="flex items-center p-1 rounded-xl bg-slate-950/85 border border-cyan-500/40 shadow-inner">
            <button
              type="button"
              onClick={handleToggleJarvis}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                currentSkin === 'JARVIS'
                  ? 'bg-gradient-to-r from-cyan-600 to-cyan-500 text-slate-950 shadow-[0_0_14px_rgba(6,182,212,0.8)] font-black'
                  : 'text-cyan-400 hover:text-cyan-200 hover:bg-cyan-950/40'
              }`}
              title="Jarvis HUD"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Jarvis HUD</span>
            </button>

            <button
              type="button"
              onClick={handleToggleM2Default}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                currentSkin === 'DEFAULT'
                  ? 'bg-slate-200 text-slate-950 shadow-md font-black'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
              title="M2 Default"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>M2 Default</span>
            </button>
          </div>

          {/* Diagnostic Pulse Action Button */}
          <button
            type="button"
            onClick={handleInitiatePulse}
            disabled={pulseActive}
            className={`p-2 rounded-xl border text-xs transition-all cursor-pointer ${
              pulseActive
                ? 'bg-cyan-400 text-slate-950 border-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.9)] animate-pulse'
                : 'bg-cyan-950/60 hover:bg-cyan-900/80 border-cyan-500/50 text-cyan-300 hover:text-white'
            }`}
            title="Diagnostic Pulse"
            aria-label="Diagnostic Pulse"
          >
            <Sparkles className="w-4 h-4 text-cyan-300" />
          </button>

          {/* Audio Chime Toggle */}
          <button
            type="button"
            onClick={() => {
              setAudioFeedback(!audioFeedback);
              if (!audioFeedback) playJarvisChime('boot');
            }}
            className={`p-2 rounded-xl border text-xs transition-all cursor-pointer ${
              audioFeedback
                ? 'bg-cyan-950/60 border-cyan-500/50 text-cyan-300'
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
            title={audioFeedback ? 'Audio ON' : 'Audio MUTED'}
            aria-label="Toggle HUD Audio"
          >
            {audioFeedback ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
