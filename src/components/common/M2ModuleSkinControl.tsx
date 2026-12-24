// src/components/common/M2ModuleSkinControl.tsx
// =========================================================================
// M2 MODULE SKIN CONTROL (COMPACT INDIVIDUAL SELECTOR)
//
// Governed by M2 Single CMD:
// "Add a compact MODULE SKIN button/control to every eligible M2 AI Master module.
// The control must be available consistently across modules.
// Clicking opens a compact selector containing exactly:
// WHITE, BLACK, GOLDEN, DEFAULT"
// =========================================================================

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Palette, Check, Sparkles, X } from 'lucide-react';
import {
  m2ModuleSkinControllerService,
  ModuleSkin,
} from '../../services/m2ModuleSkinControllerService';

interface M2ModuleSkinControlProps {
  moduleId: string;
  moduleName?: string;
  compact?: boolean;
  className?: string;
  onNavigateToThemesManager?: () => void;
}

const SKIN_OPTIONS: Array<{
  id: ModuleSkin;
  label: string;
  desc: string;
  previewClass: string;
  badgeBg: string;
}> = [
  {
    id: 'GOLDEN',
    label: 'Obsidian Gold Skin',
    desc: 'Deep obsidian black surfaces with luminous 24K gold accents across the M2 suite',
    previewClass: 'bg-[#070503] border-amber-400 text-amber-300 shadow-[0_0_14px_rgba(245,158,11,0.55)]',
    badgeBg: 'bg-[#1a1206] text-amber-300 border-amber-400/70 shadow-[0_0_8px_rgba(245,158,11,0.28)]',
  },
  {
    id: 'JARVIS',
    label: 'Jarvis Holographic HUD',
    desc: 'Futuristic sci-fi HUD with arc-reactor glow, cyan telemetry & holographic readouts',
    previewClass: 'bg-[#040d1a] border-cyan-400 text-cyan-300 shadow-[0_0_16px_rgba(6,182,212,0.6)]',
    badgeBg: 'bg-cyan-950/90 text-cyan-300 border-cyan-400/80 shadow-[0_0_10px_rgba(6,182,212,0.3)]',
  },
  {
    id: 'WHITE',
    label: 'White',
    desc: 'Light module appearance with WCAG AA contrast',
    previewClass: 'bg-white border-slate-300 text-slate-900',
    badgeBg: 'bg-slate-100 text-slate-900 border-slate-300',
  },
  {
    id: 'BLACK',
    label: 'Black',
    desc: 'Dark module appearance with deep obsidian panels',
    previewClass: 'bg-black border-slate-700 text-white',
    badgeBg: 'bg-black text-slate-100 border-slate-800',
  },
  {
    id: 'GLASS',
    label: 'Glassmorphism',
    desc: 'Frosted translucent glass with backdrop blur & cyan aura',
    previewClass: 'bg-slate-900/60 backdrop-blur border-cyan-400 text-cyan-200 shadow-[0_0_10px_rgba(56,189,248,0.5)]',
    badgeBg: 'bg-cyan-950/80 text-cyan-300 border-cyan-500/50 backdrop-blur',
  },
  {
    id: 'DEFAULT',
    label: 'Default (Obsidian Gold)',
    desc: 'Inherits authoritative global M2 Obsidian Gold system theme',
    previewClass: 'bg-gradient-to-r from-[#0c0904] to-[#261a08] border-amber-500 text-amber-200',
    badgeBg: 'bg-[#1a1206] text-amber-300 border-amber-500/40',
  },
];

export const M2ModuleSkinControl: React.FC<M2ModuleSkinControlProps> = ({
  moduleId,
  moduleName,
  compact = false,
  className = '',
  onNavigateToThemesManager,
}) => {
  const [skin, setSkin] = useState<ModuleSkin>(() =>
    m2ModuleSkinControllerService.getSkin(moduleId)
  );
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial fetch
    setSkin(m2ModuleSkinControllerService.getSkin(moduleId));

    // Subscribe to changes
    const unsubscribe = m2ModuleSkinControllerService.subscribe((changedModuleId) => {
      if (
        !changedModuleId ||
        changedModuleId === m2ModuleSkinControllerService.getCanonicalModuleId(moduleId)
      ) {
        setSkin(m2ModuleSkinControllerService.getSkin(moduleId));
      }
    });

    return () => unsubscribe();
  }, [moduleId]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleSelectSkin = (selectedSkin: ModuleSkin) => {
    m2ModuleSkinControllerService.setSkin(moduleId, selectedSkin);
    setSkin(selectedSkin);
    setIsOpen(false);
  };

  const currentOption = SKIN_OPTIONS.find((opt) => opt.id === skin) || SKIN_OPTIONS[0];

  return (
    <div ref={dropdownRef} className={`relative inline-block text-left ${className}`}>
      {/* Trigger Button */}
      <button
        id={`m2-skin-btn-${moduleId}`}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 rounded-xl border transition-all cursor-pointer select-none ${
          compact
            ? 'px-2 py-1 text-[10px] font-mono font-bold'
            : 'px-2.5 py-1.5 text-xs font-mono font-bold'
        } ${
          skin === 'JARVIS'
            ? 'bg-[#041224] border-cyan-400/80 text-cyan-300 shadow-[0_0_14px_rgba(6,182,212,0.45)] hover:border-cyan-300'
            : skin === 'GOLDEN'
            ? 'bg-amber-950/70 border-amber-500/50 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.2)] hover:border-amber-400'
            : skin === 'WHITE'
            ? 'bg-white/90 border-slate-300 text-slate-900 shadow-sm hover:bg-white'
            : skin === 'BLACK'
            ? 'bg-black/90 border-slate-700 text-slate-100 shadow-sm hover:border-slate-500'
            : 'bg-slate-900/90 border-slate-700 text-slate-300 hover:border-cyan-500/50 hover:text-cyan-300'
        }`}
        title={`Module Skin: ${skin} (Click to change for ${moduleName || moduleId})`}
        aria-label={`Module Skin selector for ${moduleName || moduleId}, currently ${skin}`}
      >
        <Palette
          className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} ${
            skin === 'GOLDEN' ? 'text-amber-400 animate-pulse' : 'text-cyan-400'
          }`}
        />
        <span className="uppercase tracking-wider">SKIN:</span>
        <span
          className={`px-1 rounded text-[9px] uppercase font-bold border ${currentOption.badgeBg}`}
        >
          {skin}
        </span>
      </button>

      {/* Individual Skin Colour Pop Up Window - Overlay to Any Page at the Top */}
      {isOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[999999] pointer-events-auto flex justify-center items-start pt-14 sm:pt-16 px-4 animate-in fade-in duration-200">
          {/* Backdrop overlay covering the page */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm -z-10 cursor-pointer"
            onClick={() => setIsOpen(false)}
            aria-label="Dismiss skin selector"
          />

          {/* Skin Colour Window at the Top */}
          <div
            id={`m2-skin-dropdown-${moduleId}`}
            className="w-full max-w-md bg-[#0b0804]/98 backdrop-blur-2xl border border-amber-500/40 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.95)] ring-1 ring-amber-400/25 p-4 space-y-3 animate-in zoom-in-95 slide-in-from-top-4 duration-150 relative"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-amber-500/20">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-amber-50 font-mono tracking-wide">
                    INDIVIDUAL MODULE SKIN
                  </h3>
                  <p className="text-[11px] text-amber-300/90 font-mono">
                    Target: {moduleName || moduleId}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-amber-200/70 hover:text-amber-50 hover:bg-amber-950/50 transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-amber-100/80 font-sans">
              Independent skin for <strong className="text-amber-50 font-semibold">{moduleName || moduleId}</strong>.
              Does not modify global themes or other modules.
            </p>

            {/* Skin Options List */}
            <div className="space-y-1.5">
              {SKIN_OPTIONS.map((opt) => {
                const isSelected = skin === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectSkin(opt.id)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#191208] border-amber-400 text-amber-50 shadow-md ring-1 ring-amber-400/30'
                        : 'bg-[#0e0a05]/80 border-amber-500/15 text-amber-100/80 hover:bg-[#161007] hover:border-amber-500/35'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-full border shrink-0 ${opt.previewClass}`}
                        title={opt.label}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-amber-50 uppercase">
                            {opt.label}
                          </span>
                          {isSelected && (
                            <span className="text-[8px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/40">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-amber-200/65 truncate">{opt.desc}</p>
                      </div>
                    </div>

                    <div className="shrink-0 pl-2">
                      {isSelected ? (
                        <div className="w-5 h-5 rounded-full bg-amber-500 flex items-center justify-center text-[#070503]">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-amber-500/30 hover:border-amber-400/60" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer with Reset info & Themes Manager shortcut */}
            <div className="pt-2 border-t border-amber-500/20 space-y-2">
              <div className="flex items-center justify-between text-[10px] font-mono text-amber-200/70">
                <span>ISOLATION: MODULE ONLY</span>
                <button
                  type="button"
                  onClick={() => handleSelectSkin('DEFAULT')}
                  className="text-amber-400 hover:underline cursor-pointer font-bold"
                >
                  Reset to Obsidian Gold
                </button>
              </div>

              {onNavigateToThemesManager && (
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onNavigateToThemesManager();
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-1 px-2 rounded-lg bg-amber-950/60 hover:bg-amber-900/70 border border-amber-500/40 text-amber-300 text-[10px] font-mono font-bold transition-all cursor-pointer shadow-sm"
                >
                  <Palette className="w-3 h-3 text-amber-400" />
                  <span>Open Themes Module Manager</span>
                </button>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
