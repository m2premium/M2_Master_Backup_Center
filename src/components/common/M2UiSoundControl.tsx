// src/components/common/M2UiSoundControl.tsx
// Compact, elegant UI Interaction Sound Effects Controller for the M2 Header
// Upgraded with Portal-backed rendering and dynamic edge-clamped positioning
// to completely prevent header clipping or z-index overflow issues.

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Volume2, VolumeX, Volume1, Sliders } from 'lucide-react';
import { m2UiSoundService, UiSoundSettings } from '../../services/m2UiSoundService';

export const M2UiSoundControl: React.FC = () => {
  const [settings, setSettings] = useState<UiSoundSettings>(m2UiSoundService.getSettings());
  const [isOpen, setIsOpen] = useState(false);
  const [popoverCoords, setPopoverCoords] = useState<{ top: number; right: number } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = m2UiSoundService.subscribe((newSettings) => {
      setSettings(newSettings);
    });
    return () => unsub();
  }, []);

  // Compute position relative to trigger button with viewport edge awareness
  const updatePosition = () => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const popoverWidth = 260;
    const popoverHeight = 280;

    let top = rect.bottom + 8;
    // If popover would extend past bottom of window, flip above
    if (top + popoverHeight > window.innerHeight && rect.top - popoverHeight - 8 > 0) {
      top = rect.top - popoverHeight - 8;
    }

    // Align with trigger's right edge, clamped safely inside viewport
    const rightOffset = Math.max(
      8,
      Math.min(window.innerWidth - popoverWidth - 8, window.innerWidth - rect.right)
    );

    setPopoverCoords({
      top,
      right: rightOffset,
    });
  };

  // Re-calculate position when opened, or on window resize / scroll
  useEffect(() => {
    if (!isOpen) return;
    updatePosition();

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen]);

  // Close on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        popoverRef.current &&
        !popoverRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  const handleToggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    m2UiSoundService.setEnabled(!settings.enabled);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    m2UiSoundService.setVolume(val);
  };

  const getVolumeIcon = () => {
    if (!settings.enabled || settings.volume <= 0.01) {
      return <VolumeX className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-slate-500 shrink-0" />;
    }
    if (settings.volume < 0.4) {
      return <Volume1 className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-cyan-400 shrink-0" />;
    }
    return <Volume2 className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-cyan-300 shrink-0" />;
  };

  return (
    <div ref={containerRef} className="relative inline-block text-left shrink-0">
      {/* Header Compact Trigger Button */}
      <div className="flex items-center">
        <button
          type="button"
          id="btn-m2-ui-sound-toggle"
          onClick={handleToggleSound}
          className={`flex items-center justify-center gap-1.5 h-8 w-8 px-0 sm:h-9 sm:w-auto sm:px-2.5 rounded-xl sm:rounded-l-xl sm:rounded-r-none border text-xs font-mono font-bold transition-all cursor-pointer ${
            settings.enabled
              ? 'bg-cyan-950/70 border-cyan-500/40 text-cyan-300 hover:bg-cyan-900/80 shadow-[0_0_10px_rgba(6,182,212,0.25)]'
              : 'bg-slate-900/80 border-slate-800 text-slate-500 hover:text-slate-300'
          }`}
          title={
            settings.enabled
              ? 'UI Click Sounds: Enabled (Click to Mute)'
              : 'UI Click Sounds: Muted (Click to Enable)'
          }
          aria-label="Toggle UI Click Sounds"
        >
          {getVolumeIcon()}
          <span className="hidden xl:inline text-[11px]">
            {settings.enabled ? `${Math.round(settings.volume * 100)}%` : 'MUTED'}
          </span>
        </button>

        {/* Dropdown chevron to open volume controls */}
        <button
          type="button"
          id="btn-m2-ui-sound-settings-popover"
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(!isOpen);
          }}
          className={`hidden sm:flex h-8.5 sm:h-9 px-2 rounded-r-xl border-y border-r text-xs font-mono items-center justify-center transition-all cursor-pointer ${
            settings.enabled
              ? 'bg-cyan-950/70 border-cyan-500/40 text-cyan-400 hover:bg-cyan-900/80'
              : 'bg-slate-900/80 border-slate-800 text-slate-500 hover:text-slate-300'
          }`}
          title="Adjust UI Sound Volume"
          aria-label="UI Sound Settings"
        >
          <Sliders className="w-3.5 h-3.5 shrink-0" />
        </button>
      </div>

      {/* Portal-rendered Popover Settings Panel: immune to header clipping and stacking context limitations */}
      {isOpen &&
        popoverCoords &&
        createPortal(
          <div
            ref={popoverRef}
            id="m2-ui-sound-popover-panel"
            style={{
              position: 'fixed',
              top: `${popoverCoords.top}px`,
              right: `${popoverCoords.right}px`,
              zIndex: 99999,
            }}
            className="w-64 bg-slate-900/98 border border-slate-700/90 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] p-4 backdrop-blur-2xl font-mono text-xs space-y-3 pointer-events-auto select-none animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                UI Interaction Sounds
              </span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                  settings.enabled
                    ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {settings.enabled ? 'ACTIVE' : 'MUTED'}
              </span>
            </div>

            {/* Toggle Switch */}
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Click & Tap Audio</span>
              <button
                type="button"
                onClick={() => m2UiSoundService.setEnabled(!settings.enabled)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  settings.enabled ? 'bg-cyan-500' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    settings.enabled ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Volume Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Feedback Volume</span>
                <span className="text-cyan-400 font-bold">{Math.round(settings.volume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={settings.volume}
                onChange={handleVolumeChange}
                disabled={!settings.enabled}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 disabled:opacity-40"
              />
            </div>

            {/* Audio Independence Footnote */}
            <p className="text-[10px] text-slate-500 leading-tight pt-1 border-t border-slate-800/80">
              UI click volume is strictly independent from Quran, video, and media playback volume.
            </p>

            {/* Test Sound Button */}
            <button
              type="button"
              onClick={() => m2UiSoundService.playClick(true)}
              className="w-full py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold border border-slate-700 hover:border-cyan-500/40 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Audition UI Click</span>
            </button>
          </div>,
          document.body
        )}
    </div>
  );
};
