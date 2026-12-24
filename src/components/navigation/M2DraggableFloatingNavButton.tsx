// src/components/navigation/M2DraggableFloatingNavButton.tsx
// M2 SINGLE CMD — GLOBAL MOVABLE FLOATING NAVBAR BUTTON
// Integrated with centralized M2FloatingControlEngine (FLOAT-M2-NAVBAR)
// Supports full-screen mouse & touch drag, keyboard arrow nudge, screen clamping & position persistence

import React, { useState, useEffect } from 'react';
import { PanelLeftOpen, PanelLeftClose, GripVertical } from 'lucide-react';
import { useM2FloatingControl } from '../floating/useM2FloatingControl';
import { m2ModuleSkinControllerService } from '../../services/m2ModuleSkinControllerService';

interface M2DraggableFloatingNavButtonProps {
  isOpen: boolean;
  onToggle: () => void;
  className?: string;
}

export const M2DraggableFloatingNavButton: React.FC<M2DraggableFloatingNavButtonProps> = ({
  isOpen,
  onToggle,
  className = '',
}) => {
  const [isGolden, setIsGolden] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isGoldenActive()
  );
  const [isCopper, setIsCopper] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isCopperActive()
  );
  const [isAzure, setIsAzure] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isAzureActive()
  );
  const [isViolet, setIsViolet] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isVioletActive()
  );
  const [isSolar, setIsSolar] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isSolarActive()
  );

  useEffect(() => {
    setIsGolden(m2ModuleSkinControllerService.isGoldenActive());
    setIsCopper(m2ModuleSkinControllerService.isCopperActive());
    setIsAzure(m2ModuleSkinControllerService.isAzureActive());
    setIsViolet(m2ModuleSkinControllerService.isVioletActive());
    setIsSolar(m2ModuleSkinControllerService.isSolarActive());
    return m2ModuleSkinControllerService.subscribe(() => {
      setIsGolden(m2ModuleSkinControllerService.isGoldenActive());
      setIsCopper(m2ModuleSkinControllerService.isCopperActive());
      setIsAzure(m2ModuleSkinControllerService.isAzureActive());
      setIsViolet(m2ModuleSkinControllerService.isVioletActive());
      setIsSolar(m2ModuleSkinControllerService.isSolarActive());
    });
  }, []);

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
    triggerTap,
  } = useM2FloatingControl('FLOAT-M2-NAVBAR', {
    onTap: onToggle,
    enableKeyboardNudge: true,
  });

  const dragRingClass = isCopper
    ? 'ring-orange-300'
    : isAzure
    ? 'ring-sky-300'
    : isViolet
    ? 'ring-purple-300'
    : isSolar
    ? 'ring-orange-300'
    : isGolden
    ? 'ring-amber-300'
    : 'ring-cyan-300';

  const buttonThemeClass = isCopper
    ? 'bg-gradient-to-br from-[#0F0705]/95 via-[#26110a]/95 to-[#1C0D0A]/95 hover:from-[#1C0D0A] hover:to-[#38180e] text-orange-300 border border-orange-400/55 hover:border-orange-300 shadow-[0_0_20px_rgba(234,88,12,0.42)] ring-orange-400/35 focus-visible:ring-orange-300'
    : isAzure
    ? 'bg-gradient-to-br from-[#030B1C]/95 via-[#0B2452]/95 to-[#061635]/95 hover:from-[#061635] hover:to-[#0E2F6B] text-sky-300 border border-sky-400/60 hover:border-sky-300 shadow-[0_0_22px_rgba(14,165,233,0.48)] ring-sky-400/35 focus-visible:ring-sky-300'
    : isViolet
    ? 'bg-gradient-to-br from-[#0D041C]/95 via-[#2A0E57]/95 to-[#1A0836]/95 hover:from-[#1A0836] hover:to-[#3A1475] text-purple-300 border border-purple-400/60 hover:border-fuchsia-300 shadow-[0_0_22px_rgba(168,85,247,0.48)] ring-purple-400/35 focus-visible:ring-purple-300'
    : isSolar
    ? 'bg-gradient-to-br from-[#0B0603]/95 via-[#2D1506]/95 to-[#1B0C04]/95 hover:from-[#1B0C04] hover:to-[#401D08] text-orange-300 border border-orange-400/60 hover:border-amber-300 shadow-[0_0_22px_rgba(249,115,22,0.48)] ring-orange-400/35 focus-visible:ring-orange-300'
    : isGolden
    ? 'bg-gradient-to-br from-[#0b0804]/95 via-[#1c1306]/95 to-[#0e0a04]/95 hover:from-[#160f05] hover:to-[#2b1d08] text-amber-300 border border-amber-400/55 hover:border-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.38)] ring-amber-400/30 focus-visible:ring-amber-300'
    : 'bg-gradient-to-br from-slate-950/95 via-[#06182e]/95 to-slate-900/95 hover:from-slate-900 hover:to-cyan-950 text-cyan-300 border border-cyan-400/50 hover:border-cyan-300 shadow-[0_0_24px_rgba(6,182,212,0.45)] ring-cyan-400/30 focus-visible:ring-cyan-300';

  const glowSpanClass = isCopper || isSolar
    ? 'bg-orange-400/10 group-hover:bg-orange-400/20'
    : isAzure
    ? 'bg-sky-400/10 group-hover:bg-sky-400/20'
    : isViolet
    ? 'bg-purple-400/10 group-hover:bg-purple-400/20'
    : isGolden
    ? 'bg-amber-400/10 group-hover:bg-amber-400/20'
    : 'bg-cyan-400/10 group-hover:bg-cyan-400/20';

  const iconColorClass = isCopper || isSolar
    ? 'text-orange-300 drop-shadow-[0_0_8px_rgba(249,115,22,0.65)]'
    : isAzure
    ? 'text-sky-300 drop-shadow-[0_0_8px_rgba(14,165,233,0.7)]'
    : isViolet
    ? 'text-purple-300 drop-shadow-[0_0_8px_rgba(168,85,247,0.7)]'
    : isGolden
    ? 'text-amber-300 drop-shadow-[0_0_8px_rgba(245,158,11,0.65)]'
    : 'text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.7)]';

  const handleBadgeClass = isCopper
    ? 'bg-[#26110a] border-orange-400/80'
    : isAzure
    ? 'bg-[#0B2452] border-sky-400/80'
    : isViolet
    ? 'bg-[#2A0E57] border-purple-400/80'
    : isSolar
    ? 'bg-[#2D1506] border-orange-400/80'
    : isGolden
    ? 'bg-[#1a1205] border-amber-400/80'
    : 'bg-cyan-950 border-cyan-400/80';

  const gripTextClass = isCopper || isSolar
    ? 'text-orange-300'
    : isAzure
    ? 'text-sky-300'
    : isViolet
    ? 'text-purple-300'
    : isGolden
    ? 'text-amber-300'
    : 'text-cyan-300';

  return (
    <div
      ref={containerRef}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        zIndex: Math.max(zIndex || 0, 99999),
        touchAction: 'none',
      }}
      className={`fixed select-none pointer-events-auto hidden lg:flex items-center group transition-transform ${
        isDragging
          ? `cursor-grabbing scale-110 shadow-2xl ring-2 ${dragRingClass}`
          : 'cursor-grab'
      } ${className}`}
    >
      <button
        id="floating-navbar-shortcut-btn"
        data-testid="floating-navbar-shortcut-btn"
        type="button"
        tabIndex={0}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          // If activated via keyboard (Enter / Space: e.detail === 0)
          if (e.detail === 0) {
            triggerTap();
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onDoubleClick={handleDoubleClick}
        onKeyDown={handleKeyDown}
        className={`relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-2xl backdrop-blur-xl transition-all duration-150 active:scale-95 group ring-1 focus-visible:outline-none focus-visible:ring-2 cursor-pointer pointer-events-auto ${buttonThemeClass}`}
        title={
          isOpen
            ? 'Collapse Navigation Bar • Draggable anywhere (left, right, top, bottom, center) • Double-click to reset'
            : 'Open Navigation Bar • Draggable anywhere (left, right, top, bottom, center) • Double-click to reset'
        }
        aria-label="Toggle Navigation Bar Shortcut (Draggable Floating Button)"
      >
        {/* Glow ambient highlight */}
        <span className={`absolute inset-0 rounded-2xl transition-colors pointer-events-none ${glowSpanClass}`} />

        {/* Dynamic Nav Icon */}
        {isOpen ? (
          <PanelLeftClose className={`w-5 h-5 transition-transform group-hover:-translate-x-0.5 pointer-events-none ${iconColorClass}`} />
        ) : (
          <PanelLeftOpen className={`w-5 h-5 transition-transform group-hover:translate-x-0.5 pointer-events-none ${iconColorClass}`} />
        )}

        {/* 4-Way Drag Affordance Handle */}
        <span
          data-drag-handle="true"
          className={`absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full border flex items-center justify-center shadow-md transition-all group-hover:scale-110 pointer-events-none ${handleBadgeClass}`}
          title="Drag to left, right, top, bottom, or center"
        >
          <GripVertical className={`w-2.5 h-2.5 ${gripTextClass}`} />
        </span>
      </button>
    </div>
  );
};
