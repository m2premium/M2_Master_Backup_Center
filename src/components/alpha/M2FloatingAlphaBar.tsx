// src/components/alpha/M2FloatingAlphaBar.tsx
// Authoritative Global Floating M2 Alpha Interface
// Default compact appearance: [ ✦ Alpha   🎤   🔊   − ]
// Draggable, Resizable, Minimizable, Expandable, Closable, Overlay-capable, Responsive

import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Minimize2,
  Maximize2,
  X,
  Send,
  Radio,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Play,
  Pause,
  RotateCcw,
  Sliders,
  ExternalLink,
  ChevronRight,
  Terminal,
  Activity,
  Layers,
} from 'lucide-react';
import { m2AlphaService } from '../../services/m2AlphaService';
import { m2AlphaUniversalIntegrationLayer } from '../../services/m2AlphaUniversalIntegrationLayer';
import { M2AlphaState, AlphaInteractionState, AlphaContext } from '../../types/m2AlphaTypes';
import { useM2FloatingControl } from '../floating/useM2FloatingControl';
import { M2AlphaHolographicAvatar } from './M2AlphaHolographicAvatar';
import { m2ModuleSkinControllerService } from '../../services/m2ModuleSkinControllerService';
import idleAsset from '../../assets/images/m2_splash_bg_portrait_1798313108538.jpg';

interface M2FloatingAlphaBarProps {
  activeTab?: string;
  onNavigateToModule?: (tab: string) => void;
}

export const M2FloatingAlphaBar: React.FC<M2FloatingAlphaBarProps> = ({
  activeTab,
  onNavigateToModule,
}) => {
  const [state, setState] = useState<M2AlphaState>(m2AlphaService.getState());
  const [currentContext, setCurrentContext] = useState<AlphaContext>(m2AlphaUniversalIntegrationLayer.getCurrentContext());
  const [textInput, setTextInput] = useState('');
  const [isResizing, setIsResizing] = useState(false);
  const [isGolden, setIsGolden] = useState<boolean>(() => m2ModuleSkinControllerService.isGoldenActive());
  const [isCopper, setIsCopper] = useState<boolean>(() => m2ModuleSkinControllerService.isCopperActive());
  const [isAzure, setIsAzure] = useState<boolean>(() => m2ModuleSkinControllerService.isAzureActive());
  const [isViolet, setIsViolet] = useState<boolean>(() => m2ModuleSkinControllerService.isVioletActive());
  const [isSolar, setIsSolar] = useState<boolean>(() => m2ModuleSkinControllerService.isSolarActive());
  const resizeStartRef = useRef<{ startX: number; startY: number; startW: number; startH: number } | null>(null);

  const handleResizePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);
    resizeStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startW: state.floatingBar.size.width,
      startH: state.floatingBar.size.height,
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleResizePointerMove = (e: React.PointerEvent) => {
    if (!isResizing || !resizeStartRef.current) return;
    const deltaX = e.clientX - resizeStartRef.current.startX;
    const deltaY = e.clientY - resizeStartRef.current.startY;
    const newW = resizeStartRef.current.startW + deltaX;
    const newH = resizeStartRef.current.startH + deltaY;
    m2AlphaService.setFloatingBarSize(newW, newH);
  };

  const handleResizePointerUp = (e: React.PointerEvent) => {
    if (isResizing) {
      setIsResizing(false);
      resizeStartRef.current = null;
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {}
    }
  };

  const {
    position,
    zIndex,
    isDragging,
    containerRef,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerCancel,
    handleDoubleClick,
    handleKeyDown,
  } = useM2FloatingControl('FLOAT-M2-ALPHA', {
    enableKeyboardNudge: true,
  });

  useEffect(() => {
    // Automatically open Alpha floating window always
    m2AlphaService.openFloatingBar();
    const unsub = m2AlphaService.subscribe((s) => setState(s));
    const unsubCtx = m2AlphaUniversalIntegrationLayer.subscribe((c) => setCurrentContext(c));
    const unsubSkin = m2ModuleSkinControllerService.subscribe(() => {
      setIsGolden(m2ModuleSkinControllerService.isGoldenActive());
      setIsCopper(m2ModuleSkinControllerService.isCopperActive());
      setIsAzure(m2ModuleSkinControllerService.isAzureActive());
      setIsViolet(m2ModuleSkinControllerService.isVioletActive());
      setIsSolar(m2ModuleSkinControllerService.isSolarActive());
    });
    return () => {
      unsub();
      unsubCtx();
      unsubSkin();
    };
  }, []);

  // Sync position into m2AlphaService state
  useEffect(() => {
    if (position.x !== state.floatingBar.position.x || position.y !== state.floatingBar.position.y) {
      m2AlphaService.setFloatingBarPosition(position.x, position.y);
    }
  }, [position.x, position.y, state.floatingBar.position.x, state.floatingBar.position.y]);

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    m2AlphaService.processSpokenCommand(textInput.trim());
    setTextInput('');
  };

  // Suppress floating bar on Dashboard and M2-Alpha Center where native Alpha avatar is already anchored
  if (activeTab === 'dashboard' || activeTab === 'm2-alpha') {
    return null;
  }

  if (!state.floatingBar.isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-[120] flex items-center gap-2 select-none">
        {/* Quick Mic Button */}
        <button
          type="button"
          onClick={() => {
            m2AlphaService.toggleFloatingBar();
            m2AlphaService.startListening();
          }}
          className={`w-10 h-10 rounded-full border hover:text-white flex items-center justify-center shadow-2xl backdrop-blur-md cursor-pointer hover:scale-105 active:scale-95 transition-all ${
            isCopper
              ? 'bg-[#0F0705]/95 border-orange-500/55 text-orange-400'
              : isAzure
              ? 'bg-[#030B1C]/95 border-sky-400/60 text-sky-300'
              : isViolet
              ? 'bg-[#0D041C]/95 border-purple-400/60 text-purple-300'
              : isSolar
              ? 'bg-[#0B0603]/95 border-orange-400/60 text-orange-300'
              : isGolden
              ? 'bg-[#090603]/95 border-amber-500/50 text-amber-400'
              : 'bg-slate-950/90 border-cyan-500/50 text-cyan-400'
          }`}
          title="Quick Voice Command to Alpha"
        >
          <Mic className="w-4 h-4" />
        </button>

        {/* Primary Draggable Avatar Launcher Button */}
        <button
          type="button"
          onClick={() => m2AlphaService.toggleFloatingBar()}
          className={`group relative flex items-center gap-2 p-1.5 pr-3.5 rounded-full border backdrop-blur-xl hover:scale-105 active:scale-95 transition-all cursor-pointer ${
            isCopper
              ? 'bg-[#0F0705]/95 border-orange-400/65 shadow-[0_0_20px_rgba(234,88,12,0.4)]'
              : isAzure
              ? 'bg-[#030B1C]/95 border-sky-400/65 shadow-[0_0_22px_rgba(14,165,233,0.45)]'
              : isViolet
              ? 'bg-[#0D041C]/95 border-purple-400/65 shadow-[0_0_22px_rgba(168,85,247,0.45)]'
              : isSolar
              ? 'bg-[#0B0603]/95 border-orange-400/65 shadow-[0_0_22px_rgba(249,115,22,0.45)]'
              : isGolden
              ? 'bg-[#090603]/95 border-amber-400/60 shadow-[0_0_20px_rgba(245,158,11,0.35)]'
              : 'bg-slate-950/90 border-cyan-400/60 shadow-[0_0_20px_rgba(0,180,216,0.4)]'
          }`}
          title="Open Global M2-Alpha AI Assistant Window"
        >
          <div
            className={`w-9 h-9 rounded-full overflow-hidden border flex items-center justify-center shrink-0 ${
              isCopper || isSolar
                ? 'bg-orange-950/80 border-orange-400/60'
                : isAzure
                ? 'bg-[#061635]/90 border-sky-400/60'
                : isViolet
                ? 'bg-[#1A0836]/90 border-purple-400/60'
                : isGolden
                ? 'bg-amber-950/80 border-amber-400/60'
                : 'bg-cyan-950/80 border-cyan-400/60'
            }`}
          >
            <M2AlphaHolographicAvatar mode="compact" scale={0.7} />
          </div>
          <div className="flex flex-col text-left">
            <span className={`text-xs font-black group-hover:text-white tracking-wide ${isCopper || isSolar ? 'text-orange-200' : isAzure ? 'text-sky-200' : isViolet ? 'text-purple-200' : isGolden ? 'text-amber-200' : 'text-cyan-200'}`}>
              ✦ ALPHA
            </span>
            <span className={`text-[9px] font-mono ${isCopper || isSolar ? 'text-orange-400/85' : isAzure ? 'text-sky-400/85' : isViolet ? 'text-purple-400/85' : isGolden ? 'text-amber-400/85' : 'text-cyan-400/80'}`}>
              {state.state === "LISTENING" ? "LISTENING..." : state.state === "SPEAKING" ? "SPEAKING..." : "READY"}
            </span>
          </div>
        </button>
      </div>
    );
  }

  // Visual State indicator styling
  const getStateBadge = (st: AlphaInteractionState) => {
    switch (st) {
      case 'LISTENING':
        return {
          bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          dot: 'bg-emerald-400 animate-ping',
          label: 'LISTENING',
        };
      case 'PROCESSING':
        return {
          bg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          dot: 'bg-amber-400 animate-spin',
          label: 'PROCESSING',
        };
      case 'SPEAKING':
        return {
          bg: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
          dot: 'bg-purple-400 animate-pulse',
          label: 'SPEAKING',
        };
      case 'WAITING_CONFIRMATION':
        return {
          bg: 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse',
          dot: 'bg-rose-400 animate-ping',
          label: 'CONFIRMATION REQUIRED',
        };
      case 'ERROR':
        return {
          bg: 'bg-red-500/20 text-red-300 border-red-500/40',
          dot: 'bg-red-400',
          label: 'ERROR',
        };
      case 'OFFLINE':
        return {
          bg: 'bg-slate-500/20 text-slate-400 border-slate-500/40',
          dot: 'bg-slate-400',
          label: 'OFFLINE',
        };
      case 'IDLE':
      default:
        return {
          bg: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
          dot: 'bg-cyan-400',
          label: 'IDLE',
        };
    }
  };

  const stateInfo = getStateBadge(state.state);

  // -------------------------------------------------------------
  // 1. MINIMIZED STATE: Small Floating Button (Like Navbar Floating Buttons)
  // -------------------------------------------------------------
  if (state.floatingBar.isMinimized) {
    return (
      <div
        id="m2-floating-alpha-minimized"
        ref={containerRef}
        style={{
          position: 'fixed',
          left: `${position.x}px`,
          top: `${position.y}px`,
          zIndex,
          touchAction: 'none',
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onDoubleClick={handleDoubleClick}
        onKeyDown={handleKeyDown}
        className={`select-none pointer-events-auto transition-all duration-150 animate-in fade-in zoom-in-95 ${
          isDragging ? 'scale-[1.08] cursor-grabbing shadow-2xl' : 'cursor-grab'
        }`}
      >
        <button
          id="m2-floating-alpha-btn"
          type="button"
          tabIndex={0}
          onClick={() => {
            m2AlphaService.restoreFloatingBar();
          }}
          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-md relative group ring-1 ${
            state.state === 'LISTENING'
              ? 'bg-slate-950/95 border-rose-500 text-rose-300 shadow-[0_0_25px_rgba(244,63,94,0.6)] ring-rose-400/50 animate-pulse'
              : state.state === 'SPEAKING'
              ? 'bg-slate-950/95 border-purple-500 text-purple-300 ring-purple-400/50 shadow-[0_0_25px_rgba(168,85,247,0.5)]'
              : isCopper
              ? 'bg-[#0F0705]/95 border-orange-500/60 text-orange-300 ring-orange-400/35 hover:border-orange-400 hover:bg-[#1C0D0A] shadow-[0_0_20px_rgba(234,88,12,0.4)]'
              : isAzure
              ? 'bg-[#030B1C]/95 border-sky-400/60 text-sky-300 ring-sky-400/35 hover:border-sky-300 hover:bg-[#061635] shadow-[0_0_20px_rgba(14,165,233,0.45)]'
              : isViolet
              ? 'bg-[#0D041C]/95 border-purple-400/60 text-purple-300 ring-purple-400/35 hover:border-fuchsia-300 hover:bg-[#1A0836] shadow-[0_0_20px_rgba(168,85,247,0.45)]'
              : isSolar
              ? 'bg-[#0B0603]/95 border-orange-400/60 text-orange-300 ring-orange-400/35 hover:border-amber-300 hover:bg-[#1B0C04] shadow-[0_0_20px_rgba(249,115,22,0.45)]'
              : isGolden
              ? 'bg-[#090603]/95 border-amber-500/60 text-amber-300 ring-amber-400/30 hover:border-amber-400 hover:bg-[#140e06] shadow-[0_0_20px_rgba(245,158,11,0.38)]'
              : 'bg-slate-950/95 border-cyan-500/60 text-cyan-300 ring-cyan-400/30 hover:border-cyan-400 hover:bg-slate-900 shadow-[0_0_20px_rgba(6,182,212,0.45)]'
          }`}
          title={`Alpha Voice Assistant: ${state.state} • Drag anywhere to reposition • Click to open controls`}
          aria-label="Floating Alpha Assistant Button"
        >
          {state.state === 'LISTENING' ? (
            <Mic className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-rose-400 animate-pulse shrink-0 transition-transform group-hover:scale-110 pointer-events-none" />
          ) : (
            <Sparkles className={`w-4 h-4 sm:w-4.5 sm:h-4.5 group-hover:rotate-12 transition-transform shrink-0 pointer-events-none ${isCopper || isSolar ? 'text-orange-300' : isAzure ? 'text-sky-300' : isViolet ? 'text-purple-300' : isGolden ? 'text-amber-300' : 'text-cyan-300'}`} />
          )}

          {/* Active status indicator dot (like navbar notification dot) */}
          {(state.state === 'LISTENING' || state.state === 'SPEAKING' || state.state === 'PROCESSING') && (
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                state.state === 'LISTENING' ? 'bg-rose-400' : 'bg-purple-400'
              }`} />
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                state.state === 'LISTENING' ? 'bg-rose-500' : 'bg-purple-500'
              }`} />
            </span>
          )}
        </button>
      </div>
    );
  }

  // -------------------------------------------------------------
  // 2. DEFAULT COMPACT APPEARANCE: [ Name | Record | Speaker | Read This Page | Expand To Console | Minimized | Exit ]
  // -------------------------------------------------------------
  if (!state.floatingBar.isExpandedConsole) {
    return (
      <div
        id="m2-floating-alpha-bar-compact"
        ref={containerRef}
        style={{
          position: 'fixed',
          left: `${position.x}px`,
          top: `${position.y}px`,
          zIndex,
          touchAction: 'none',
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onDoubleClick={handleDoubleClick}
        onKeyDown={handleKeyDown}
        className="select-none pointer-events-auto transition-all animate-in fade-in slide-in-from-top-2 duration-150"
      >
        <div
          className={`backdrop-blur-2xl border rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.85)] ring-1 px-3 py-1.5 flex items-center gap-1.5 ${
            isCopper
              ? 'bg-[#0F0705]/95 border-orange-500/45 ring-orange-400/25 text-orange-50'
              : isAzure
              ? 'bg-[#030B1C]/95 border-sky-400/50 ring-sky-400/25 text-sky-50'
              : isViolet
              ? 'bg-[#0D041C]/95 border-purple-400/50 ring-purple-400/25 text-purple-50'
              : isSolar
              ? 'bg-[#0B0603]/95 border-orange-400/50 ring-orange-400/25 text-orange-50'
              : isGolden
              ? 'bg-[#090603]/95 border-amber-500/45 ring-amber-400/20 text-amber-50'
              : 'bg-slate-950/95 border-cyan-500/40 ring-cyan-400/20 text-slate-100'
          } ${
            isDragging
              ? isCopper || isSolar
                ? 'cursor-grabbing ring-2 ring-orange-400 scale-[1.02]'
                : isAzure
                ? 'cursor-grabbing ring-2 ring-sky-400 scale-[1.02]'
                : isViolet
                ? 'cursor-grabbing ring-2 ring-purple-400 scale-[1.02]'
                : isGolden
                ? 'cursor-grabbing ring-2 ring-amber-400 scale-[1.02]'
                : 'cursor-grabbing ring-2 ring-cyan-400 scale-[1.02]'
              : 'cursor-grab'
          }`}
          title="Drag anywhere to reposition Alpha bar • Double-click to reset"
        >
          {/* 1. Holographic Avatar + Name */}
          <div className="flex items-center gap-2 pl-0.5 pr-1 select-none pointer-events-none">
            <div
              className={`w-5 h-5 rounded-full overflow-hidden border shrink-0 ${
                isCopper || isSolar
                  ? 'border-orange-400/60 shadow-[0_0_8px_rgba(249,115,22,0.45)]'
                  : isAzure
                  ? 'border-sky-400/60 shadow-[0_0_8px_rgba(14,165,233,0.45)]'
                  : isViolet
                  ? 'border-purple-400/60 shadow-[0_0_8px_rgba(168,85,247,0.45)]'
                  : isGolden
                  ? 'border-amber-400/60 shadow-[0_0_8px_rgba(245,158,11,0.4)]'
                  : 'border-cyan-400/60 shadow-[0_0_8px_rgba(0,240,255,0.4)]'
              }`}
            >
              <img
                src={idleAsset}
                alt="Alpha"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[60%_18%]"
              />
            </div>
            <span
              className={`text-xs font-black tracking-wide bg-clip-text text-transparent ${
                isCopper || isSolar
                  ? 'bg-gradient-to-r from-orange-300 via-amber-200 to-orange-400'
                  : isAzure
                  ? 'bg-gradient-to-r from-sky-300 via-cyan-200 to-blue-400'
                  : isViolet
                  ? 'bg-gradient-to-r from-purple-300 via-fuchsia-200 to-purple-400'
                  : isGolden
                  ? 'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400'
                  : 'bg-gradient-to-r from-cyan-300 via-teal-200 to-indigo-200'
              }`}
            >
              Alpha
            </span>
          </div>

          <div className={`h-4 w-[1px] shrink-0 mx-0.5 ${isCopper || isSolar ? 'bg-orange-500/25' : isAzure ? 'bg-sky-500/25' : isViolet ? 'bg-purple-500/25' : isGolden ? 'bg-amber-500/25' : 'bg-slate-800'}`} />

          {/* 2. Record Button */}
          <button
            id="m2-alpha-bar-record-btn"
            onClick={() => m2AlphaService.toggleListening()}
            className={`p-1.5 rounded-lg transition-all cursor-pointer flex items-center justify-center shrink-0 ${
              state.state === 'LISTENING'
                ? 'bg-rose-500 hover:bg-rose-400 text-white font-bold shadow-[0_0_12px_rgba(244,63,94,0.7)] animate-pulse'
                : isCopper || isSolar
                ? 'bg-orange-500/15 hover:bg-orange-500/25 text-orange-300 border border-orange-500/35'
                : isAzure
                ? 'bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-400/35'
                : isViolet
                ? 'bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border border-purple-400/35'
                : isGolden
                ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/35'
                : 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30'
            }`}
            title={state.state === 'LISTENING' ? 'Recording (Click to stop)' : 'Record (Push to talk)'}
            aria-label="Record button"
          >
            {state.state === 'LISTENING' ? (
              <Mic className="w-3.5 h-3.5 fill-current text-white animate-pulse" />
            ) : (
              <Mic className="w-3.5 h-3.5" />
            )}
          </button>

          {/* 3. Speaker */}
          <button
            id="m2-alpha-bar-speaker-btn"
            onClick={() => m2AlphaService.setVoiceSettings({ enabled: !state.voiceSettings.enabled })}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
              state.voiceSettings.enabled
                ? isCopper || isSolar
                  ? 'text-orange-400 hover:bg-orange-950/60 hover:text-orange-300'
                  : isAzure
                  ? 'text-sky-400 hover:bg-sky-950/60 hover:text-sky-300'
                  : isViolet
                  ? 'text-purple-400 hover:bg-purple-950/60 hover:text-purple-300'
                  : isGolden
                  ? 'text-amber-400 hover:bg-amber-950/60 hover:text-amber-300'
                  : 'text-cyan-400 hover:bg-slate-800 hover:text-cyan-300'
                : 'text-rose-400 hover:bg-slate-800 hover:text-rose-300'
            }`}
            title={state.voiceSettings.enabled ? 'Speaker enabled (Click to mute)' : 'Speaker muted (Click to unmute)'}
            aria-label="Speaker"
          >
            {state.voiceSettings.enabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          {/* 4. Read this page */}
          <button
            id="m2-alpha-bar-read-page-btn"
            onClick={() => m2AlphaService.startPageReading('FULL_PAGE')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
              state.pageReader.status === 'READING'
                ? 'bg-purple-500/25 text-purple-300 border border-purple-500/40 animate-pulse'
                : isCopper || isSolar
                ? 'text-orange-200/70 hover:bg-orange-950/60 hover:text-orange-300'
                : isAzure
                ? 'text-sky-200/70 hover:bg-sky-950/60 hover:text-sky-300'
                : isViolet
                ? 'text-purple-200/70 hover:bg-purple-950/60 hover:text-purple-300'
                : isGolden
                ? 'text-amber-200/70 hover:bg-amber-950/60 hover:text-amber-300'
                : 'text-slate-400 hover:bg-slate-800 hover:text-purple-300'
            }`}
            title="Read this page"
            aria-label="Read this page"
          >
            <BookOpen className="w-3.5 h-3.5" />
          </button>

          {/* 5. Expand to console */}
          <button
            id="m2-alpha-bar-expand-console-btn"
            onClick={() => m2AlphaService.expandFloatingBar()}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
              isCopper || isSolar
                ? 'hover:bg-orange-950/60 text-orange-200/70 hover:text-orange-300'
                : isAzure
                ? 'hover:bg-sky-950/60 text-sky-200/70 hover:text-sky-300'
                : isViolet
                ? 'hover:bg-purple-950/60 text-purple-200/70 hover:text-purple-300'
                : isGolden
                ? 'hover:bg-amber-950/60 text-amber-200/70 hover:text-amber-300'
                : 'hover:bg-slate-800 text-slate-400 hover:text-cyan-300'
            }`}
            title="Expand to console"
            aria-label="Expand to console"
          >
            <Terminal className="w-3.5 h-3.5" />
          </button>

          {/* 6. Minimized */}
          <button
            id="m2-alpha-bar-minimized-btn"
            onClick={() => m2AlphaService.minimizeFloatingBar()}
            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-200 transition-colors cursor-pointer shrink-0"
            title="Minimized"
            aria-label="Minimized"
          >
            <Minimize2 className="w-3.5 h-3.5" />
          </button>

          {/* 7. Exit */}
          <button
            id="m2-alpha-bar-exit-btn"
            onClick={() => m2AlphaService.closeFloatingBar()}
            className="p-1.5 hover:bg-rose-500/20 rounded-lg text-slate-400 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
            title="Exit"
            aria-label="Exit"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Floating High-Risk 2-Step Confirmation Notice if pending */}
        {state.pendingConfirmation && (
          <div className="mt-1.5 p-3 bg-slate-900/95 border border-rose-500/50 rounded-xl shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-top-2">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5 animate-pulse" />
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wide">
                  High-Impact Voice Action
                </span>
                <p className="text-xs font-semibold text-slate-200 mt-0.5">
                  {state.pendingConfirmation.spokenPrompt}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <button
                    onClick={() => m2AlphaService.executePendingConfirmation()}
                    className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px] shadow-sm transition-all"
                  >
                    Confirm & Execute
                  </button>
                  <button
                    onClick={() => m2AlphaService.cancelPendingConfirmation('Dismissed in floating bar')}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------
  // 3. EXPANDED COMMAND CONSOLE MODE
  // -------------------------------------------------------------
  return (
    <div
      id="m2-floating-alpha-console"
      ref={containerRef}
      style={{
        position: 'fixed',
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${state.floatingBar.size.width}px`,
        maxHeight: `${state.floatingBar.size.height}px`,
        zIndex,
        touchAction: 'none',
      }}
      className={`select-none flex flex-col backdrop-blur-2xl border rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.9)] overflow-hidden ring-1 animate-in fade-in zoom-in-95 duration-150 ${
        isCopper
          ? 'bg-[#0F0705]/95 border-orange-500/45 text-orange-50 ring-orange-400/25'
          : isAzure
          ? 'bg-[#030B1C]/95 border-sky-400/50 text-sky-50 ring-sky-400/25'
          : isViolet
          ? 'bg-[#0D041C]/95 border-purple-400/50 text-purple-50 ring-purple-400/25'
          : isSolar
          ? 'bg-[#0B0603]/95 border-orange-400/50 text-orange-50 ring-orange-400/25'
          : isGolden
          ? 'bg-[#090603]/95 border-amber-500/45 text-amber-50 ring-amber-400/20'
          : 'bg-slate-950/95 border-cyan-500/40 text-slate-100 ring-cyan-400/20'
      }`}
    >
      {/* Header */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onDoubleClick={handleDoubleClick}
        className={`flex items-center justify-between px-3.5 py-2.5 border-b cursor-grab active:cursor-grabbing ${
          isCopper
            ? 'bg-[#1C0D0A]/95 border-orange-500/25'
            : isAzure
            ? 'bg-[#061635]/95 border-sky-400/25'
            : isViolet
            ? 'bg-[#1A0836]/95 border-purple-400/25'
            : isSolar
            ? 'bg-[#1B0C04]/95 border-orange-400/25'
            : isGolden
            ? 'bg-[#120d06]/95 border-amber-500/20'
            : 'bg-slate-900/90 border-slate-800'
        }`}
      >
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ring-2 animate-pulse ${isCopper || isSolar ? 'bg-orange-400 ring-orange-500/35' : isAzure ? 'bg-sky-400 ring-sky-500/35' : isViolet ? 'bg-purple-400 ring-purple-500/35' : isGolden ? 'bg-amber-400 ring-amber-500/30' : 'bg-cyan-400 ring-cyan-500/30'}`} />
          <span className={`text-xs font-bold tracking-wide ${isCopper || isSolar ? 'text-orange-100' : isAzure ? 'text-sky-100' : isViolet ? 'text-purple-100' : isGolden ? 'text-amber-100' : 'text-slate-200'}`}>Alpha Command Console</span>
          <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${stateInfo.bg}`}>
            {stateInfo.label}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {/* Navigate to Full M2 Alpha Module */}
          <button
            onClick={() => {
              if (onNavigateToModule) onNavigateToModule('m2-alpha');
            }}
            className={`px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 border ${
              isCopper || isSolar
                ? 'bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 border-orange-500/40'
                : isAzure
                ? 'bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border-sky-400/40'
                : isViolet
                ? 'bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border-purple-400/40'
                : isGolden
                ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/35'
                : 'bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border-cyan-500/30'
            }`}
            title="Open Full M2 Alpha Module"
          >
            <span>MODULE</span>
            <ExternalLink className="w-3 h-3" />
          </button>

          {/* Minimize back to Compact */}
          <button
            onClick={() => m2AlphaService.expandFloatingBar()}
            className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-cyan-300 transition-colors"
            title="Collapse to compact bar"
          >
            <Minimize2 className="w-3.5 h-3.5" />
          </button>

          {/* Close */}
          <button
            onClick={() => m2AlphaService.closeFloatingBar()}
            className="p-1.5 hover:bg-rose-500/20 rounded text-slate-400 hover:text-rose-400 transition-colors"
            title="Close Alpha"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Universal Alpha Context Banner */}
      <div className="px-3 py-1.5 bg-slate-900/90 border-b border-slate-800/80 flex items-center justify-between text-[10px]">
        <div className="flex items-center gap-1.5 text-cyan-300 font-medium truncate">
          <Layers className="w-3 h-3 text-cyan-400 shrink-0" />
          <span className="font-bold text-slate-200">{currentContext?.moduleName || 'M2 Master'}</span>
          <span className="text-slate-600">/</span>
          <span className="text-cyan-400 truncate">{currentContext?.sectionName || 'Universal Interface'}</span>
        </div>
        <button
          onClick={() => m2AlphaUniversalIntegrationLayer.goBack()}
          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[9px] flex items-center gap-1 border border-slate-700 shrink-0 cursor-pointer transition-colors"
          title="Alpha Go Back"
        >
          <RotateCcw className="w-2.5 h-2.5" />
          <span>Back</span>
        </button>
      </div>

      {/* Console Body */}
      <div className="p-3 space-y-3 overflow-y-auto custom-scrollbar flex-1">
        {/* Holographic AI Avatar Floating Presence */}
        <div className="flex justify-center py-1">
          <M2AlphaHolographicAvatar
            mode="floating"
            isInteracting={true}
            isSpeaking={state.state === 'SPEAKING'}
            isListening={state.state === 'LISTENING'}
            isThinking={state.state === 'PROCESSING'}
            scale={0.92}
          />
        </div>

        {/* Live Audio Waveform & Status */}
        <div className="p-2.5 bg-slate-900/70 border border-slate-800 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => m2AlphaService.toggleListening()}
              className={`p-2 rounded-xl transition-all ${
                state.state === 'LISTENING'
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/40 animate-pulse'
                  : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
              }`}
              title="Toggle Voice Listening"
            >
              <Mic className="w-4 h-4" />
            </button>
            <div className="flex flex-col">
              <span className="text-[11px] font-bold text-slate-200">
                {state.state === 'LISTENING' ? 'Listening for speech...' : 'Alpha Standby'}
              </span>
              <span className="text-[9px] text-slate-500 font-mono">
                Wake Name: "{state.recognitionSettings.wakeWord}"
              </span>
            </div>
          </div>

          {/* Waveform */}
          <div className="flex items-center gap-1 h-5">
            {state.audioLevels.map((lvl, i) => (
              <span
                key={i}
                className="w-1 bg-cyan-400 rounded-full transition-all duration-75"
                style={{
                  height: `${Math.max(4, Math.min(20, (lvl / 100) * 20))}px`,
                  opacity: state.state === 'LISTENING' || state.state === 'SPEAKING' ? 1 : 0.25,
                }}
              />
            ))}
          </div>
        </div>

        {/* Live Speech Recognition Transcript / Feedback */}
        {(state.currentTranscript || state.lastSpokenText) && (
          <div className="p-2.5 bg-slate-900/90 border border-cyan-500/20 rounded-xl space-y-1.5">
            {state.currentTranscript && (
              <div>
                <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase">Recognized:</span>
                <p className="text-xs text-slate-100 font-medium">"{state.currentTranscript}"</p>
              </div>
            )}
            {state.lastSpokenText && (
              <div>
                <span className="text-[9px] font-mono text-purple-400 font-bold uppercase">Alpha Response:</span>
                <p className="text-xs text-slate-300">{state.lastSpokenText}</p>
              </div>
            )}
          </div>
        )}

        {/* Pending 2-Step High Risk Confirmation */}
        {state.pendingConfirmation && (
          <div className="p-3 bg-rose-950/40 border border-rose-500/40 rounded-xl space-y-2">
            <div className="flex items-center gap-1.5 text-rose-400">
              <AlertTriangle className="w-4 h-4 animate-pulse" />
              <span className="text-[10px] font-bold uppercase">Security Confirmation Gate</span>
            </div>
            <p className="text-xs font-semibold text-slate-200">
              {state.pendingConfirmation.spokenPrompt}
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => m2AlphaService.executePendingConfirmation()}
                className="flex-1 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-lg shadow transition-all"
              >
                Confirm & Run
              </button>
              <button
                onClick={() => m2AlphaService.cancelPendingConfirmation('User clicked cancel')}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Page Reader Quick Widget */}
        <div className="p-2.5 bg-slate-900/60 border border-slate-800 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-purple-400" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-slate-300">Page Reader</span>
              <span className="text-[9px] text-slate-500 font-mono">
                {state.pageReader.status === 'READING' ? `Reading (${state.pageReader.progressPercent}%)` : 'Ready to read'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {state.pageReader.status === 'READING' ? (
              <button
                onClick={() => m2AlphaService.pausePageReading()}
                className="p-1 px-2 rounded bg-purple-500/20 text-purple-300 text-[10px] font-bold flex items-center gap-1 border border-purple-500/30"
              >
                <Pause className="w-3 h-3" />
                <span>Pause</span>
              </button>
            ) : (
              <button
                onClick={() => m2AlphaService.startPageReading('FULL_PAGE')}
                className="p-1 px-2 rounded bg-purple-500/20 text-purple-300 text-[10px] font-bold flex items-center gap-1 border border-purple-500/30"
              >
                <Play className="w-3 h-3" />
                <span>Read Page</span>
              </button>
            )}
            {state.pageReader.status !== 'IDLE' && (
              <button
                onClick={() => m2AlphaService.stopPageReading()}
                className="p-1 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded"
                title="Stop Reader"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Context-Aware Quick Voice Prompts */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono uppercase text-slate-500">Context-Aware Quick Prompts</span>
            <span className="text-[9px] text-cyan-400/80 font-mono">Context: {currentContext?.moduleName}</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {[
              'Alpha, what am I looking at?',
              'Alpha, explain this',
              'Alpha, what can I do here?',
              'Alpha, is this working correctly?',
              ...(currentContext?.pageId === 'm2-media'
                ? [
                    'Alpha, increase volume',
                    'Alpha, peused',
                    'Alpha, next music',
                    'Alpha, previous music',
                    'Alpha, repeat current music',
                    'Alpha, repeat all music',
                  ]
                : ['Alpha, open M2 Media', 'Alpha, read this page']),
              'Alpha, go back',
            ].map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => m2AlphaService.processSpokenCommand(prompt)}
                className="text-[10px] px-2 py-0.5 bg-slate-900 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 border border-slate-800 rounded-lg transition-colors truncate cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Text Command Input Box */}
      <form
        onSubmit={handleSendText}
        className={`p-2.5 border-t flex items-center gap-2 relative ${
          isCopper
            ? 'bg-[#1C0D0A] border-orange-500/25'
            : isAzure
            ? 'bg-[#061635] border-sky-400/25'
            : isViolet
            ? 'bg-[#1A0836] border-purple-400/25'
            : isSolar
            ? 'bg-[#1B0C04] border-orange-400/25'
            : isGolden
            ? 'bg-[#120d06] border-amber-500/20'
            : 'bg-slate-900 border-slate-800'
        }`}
      >
        <input
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder='Type a command (e.g. "open media" or "read page")...'
          className={`flex-1 border rounded-xl px-3 py-1.5 text-xs focus:outline-none transition-colors ${
            isCopper
              ? 'bg-[#0F0705] border-orange-500/35 text-orange-50 placeholder-orange-200/40 focus:border-orange-400'
              : isAzure
              ? 'bg-[#030B1C] border-sky-400/35 text-sky-50 placeholder-sky-200/40 focus:border-sky-400'
              : isViolet
              ? 'bg-[#0D041C] border-purple-400/35 text-purple-50 placeholder-purple-200/40 focus:border-purple-400'
              : isSolar
              ? 'bg-[#0B0603] border-orange-400/35 text-orange-50 placeholder-orange-200/40 focus:border-orange-400'
              : isGolden
              ? 'bg-[#090603] border-amber-500/30 text-amber-50 placeholder-amber-200/40 focus:border-amber-400'
              : 'bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-500 focus:border-cyan-500'
          }`}
        />
        <button
          type="submit"
          disabled={!textInput.trim()}
          className={`p-2 disabled:opacity-40 rounded-xl transition-all font-bold cursor-pointer ${
            isCopper || isSolar
              ? 'bg-orange-500 hover:bg-orange-400 text-stone-950'
              : isAzure
              ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
              : isViolet
              ? 'bg-purple-500 hover:bg-purple-400 text-white'
              : isGolden
              ? 'bg-amber-500 hover:bg-amber-400 text-stone-950'
              : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
          }`}
          title="Send command"
        >
          <Send className="w-3.5 h-3.5" />
        </button>

        {/* Resizable Corner Handle */}
        <div
          onPointerDown={handleResizePointerDown}
          onPointerMove={handleResizePointerMove}
          onPointerUp={handleResizePointerUp}
          onPointerCancel={handleResizePointerUp}
          className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 cursor-nwse-resize flex items-end justify-end p-0.5 opacity-60 hover:opacity-100 transition-opacity"
          title="Drag to resize Alpha window"
        >
          <svg width="6" height="6" viewBox="0 0 6 6" className={`${isCopper || isSolar ? 'text-orange-400' : isAzure ? 'text-sky-400' : isViolet ? 'text-purple-400' : isGolden ? 'text-amber-400' : 'text-cyan-400'} fill-current`}>
            <path d="M5 1L1 5h4V1z" />
          </svg>
        </div>
      </form>
    </div>
  );
};
