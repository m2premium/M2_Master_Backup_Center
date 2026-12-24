// src/components/navigation/M2CompactModuleNavigation.tsx
// M2 MASTER — COMPACT MODULE NAVIGATION COMPONENT
// Authoritative, responsive, accessible, compact module navigation control system.
// Layout: [ 🏠 Home/Dashboard ]   [ < Previous ]   [ > Next ]

import React, { useMemo, useState, useEffect } from 'react';
import { Home, ChevronLeft, ChevronRight, Tag, Settings2 } from 'lucide-react';
import {
  m2AuthoritativeModuleRegistryService,
} from '../../services/m2AuthoritativeModuleRegistryService';
import { AuthoritativeRealModule } from '../../types/m2AuthoritativeRegistryTypes';
import { m2ModuleAdvancedSystemService } from '../../services/m2ModuleAdvancedSystemService';

export type M2NavDisplayMode = 'compact' | 'labeled' | 'auto';

export interface M2CompactModuleNavigationProps {
  /** The current active module targetTab or ID */
  activeTab?: string;
  /** Primary callback to switch modules */
  setActiveTab?: (targetTab: string) => void;
  /**
   * Display mode:
   * - 'compact': Icon-only [ 🏠 ] [ < ] [ > ]
   * - 'labeled': [ Dashboard ] [ Prev: Module Name ] [ Next: Module Name ]
   * - 'auto' (default): Icon-only on mobile/tablet, subtle truncated labels on wide desktop screens
   */
  mode?: M2NavDisplayMode;
  /** Allow user to toggle between compact and labeled mode */
  showModeToggle?: boolean;
  /** Whether to render a compact module indicator chip, e.g. (1/21) */
  showModuleIndicator?: boolean;
  /** Whether to render the Advanced & System button for the active module */
  showAdvancedSystem?: boolean;
  /** Custom additional styling classes */
  className?: string;
  /** Custom ID for testing or DOM targeting */
  id?: string;
  /** Optional interceptors/callbacks */
  onNavigateHome?: () => void;
  onNavigatePrev?: (module: AuthoritativeRealModule) => void;
  onNavigateNext?: (module: AuthoritativeRealModule) => void;
}

export const M2CompactModuleNavigation: React.FC<M2CompactModuleNavigationProps> = ({
  activeTab = 'dashboard',
  setActiveTab,
  mode = 'auto',
  showModeToggle = false,
  showModuleIndicator = true,
  showAdvancedSystem = false,
  className = '',
  id = 'm2-compact-module-nav',
  onNavigateHome,
  onNavigatePrev,
  onNavigateNext,
}) => {
  // Real authoritative modules from registry
  const [realModules, setRealModules] = useState<AuthoritativeRealModule[]>(() => {
    try {
      return m2AuthoritativeModuleRegistryService.getAllRealModules();
    } catch {
      return [];
    }
  });

  // Local mode override if toggle is enabled
  const [internalMode, setInternalMode] = useState<M2NavDisplayMode>(mode);

  // Sync prop changes to internal state
  useEffect(() => {
    setInternalMode(mode);
  }, [mode]);

  // Reactive subscription to module registry changes
  useEffect(() => {
    const unsub = m2AuthoritativeModuleRegistryService.subscribe(() => {
      try {
        setRealModules(m2AuthoritativeModuleRegistryService.getAllRealModules());
      } catch {
        // preserve existing
      }
    });
    return () => unsub();
  }, []);

  // Compute current module index from authoritative module list with intelligent resolution
  const currentModuleIndex = useMemo(() => {
    if (!activeTab || realModules.length === 0) return 0;
    const target = activeTab.toLowerCase().trim();
    
    // Direct match
    let idx = realModules.findIndex(
      (m) =>
        m.navigation?.targetTab?.toLowerCase() === target ||
        m.id?.toLowerCase() === target ||
        (target === 'dashboard' && (m.id === 'MOD-DASH' || m.navigation?.targetTab === 'dashboard'))
    );
    if (idx !== -1) return idx;

    // Fuzzy matching for aliases and nested paths (e.g. 'm2-browser' vs 'browser')
    const cleanTarget = target.replace(/^m2-/, '').replace(/-main$/, '');
    idx = realModules.findIndex((m) => {
      const modTab = m.navigation?.targetTab?.toLowerCase() || '';
      const cleanModTab = modTab.replace(/^m2-/, '').replace(/-main$/, '');
      const modId = m.id?.toLowerCase() || '';
      return (
        modTab === cleanTarget ||
        cleanModTab === cleanTarget ||
        modId.toLowerCase().includes(cleanTarget)
      );
    });

    return idx !== -1 ? idx : 0;
  }, [realModules, activeTab]);

  const currentModule = currentModuleIndex >= 0 ? realModules[currentModuleIndex] : null;

  // Responsive boundary & circular workflow rule:
  // - Previous navigates to the preceding module, or wraps to the last module when at Dashboard
  const prevModule = useMemo<AuthoritativeRealModule | null>(() => {
    if (realModules.length === 0) return null;
    if (currentModuleIndex <= 0) {
      return realModules[realModules.length - 1]; // wrap to end of workflow
    }
    return realModules[currentModuleIndex - 1];
  }, [realModules, currentModuleIndex]);

  // - Next navigates to the succeeding module, or wraps to Dashboard when at the end
  const nextModule = useMemo<AuthoritativeRealModule | null>(() => {
    if (realModules.length === 0) return null;
    if (currentModuleIndex >= realModules.length - 1) {
      return realModules[0]; // wrap back to Dashboard
    }
    return realModules[currentModuleIndex + 1];
  }, [realModules, currentModuleIndex]);

  // Determine if Home/Dashboard is currently active
  const isHomeActive =
    activeTab.toLowerCase().trim() === 'dashboard' ||
    activeTab.toLowerCase().trim() === 'mod-dash' ||
    currentModule?.id === 'MOD-DASH' ||
    currentModule?.navigation?.targetTab === 'dashboard';

  // Navigation handlers
  const handleHomeClick = () => {
    if (onNavigateHome) {
      onNavigateHome();
    } else if (setActiveTab) {
      setActiveTab('dashboard');
    }
  };

  const handlePrevClick = () => {
    if (!prevModule) return;
    if (onNavigatePrev) {
      onNavigatePrev(prevModule);
    } else if (setActiveTab) {
      setActiveTab(prevModule.navigation.targetTab);
    }
  };

  const handleNextClick = () => {
    if (!nextModule) return;
    if (onNavigateNext) {
      onNavigateNext(nextModule);
    } else if (setActiveTab) {
      setActiveTab(nextModule.navigation.targetTab);
    }
  };

  const toggleMode = () => {
    setInternalMode((prev) => (prev === 'compact' ? 'labeled' : 'compact'));
  };

  // Label display logic depending on mode:
  // 'compact': never show text labels
  // 'labeled': always show text labels
  // 'auto': hide text labels on mobile/tablet (< lg), show on desktop (>= lg)
  const isCompactOnly = internalMode === 'compact';
  const isLabeledForced = internalMode === 'labeled';

  return (
    <nav
      id={id}
      aria-label="Module Stepper Navigation"
      className={`inline-flex items-center gap-1 p-0.5 bg-slate-950/90 border border-cyan-500/25 rounded-xl shadow-inner backdrop-blur-md flex-shrink-0 select-none ${className}`}
    >
      {/* 1. HOME / DASHBOARD CONTROL (Primary Emphasis) */}
      <button
        type="button"
        id={`${id}-btn-home`}
        onClick={handleHomeClick}
        aria-label="Dashboard"
        title="Dashboard — Instant return to Master Dashboard"
        className={`h-8 min-w-[32px] inline-flex items-center justify-center rounded-lg text-xs font-mono font-bold transition-all duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-1 focus-visible:ring-offset-slate-950 active:scale-95 ${
          isCompactOnly
            ? 'px-2'
            : isLabeledForced
            ? 'px-2.5 gap-1.5'
            : 'px-2 lg:px-2.5 gap-1.5'
        } ${
          isHomeActive
            ? 'bg-sky-500 text-slate-950 font-black shadow-[0_0_12px_rgba(56,189,248,0.5)] border border-sky-400'
            : 'bg-slate-900/80 hover:bg-sky-950/60 text-sky-400 hover:text-sky-200 border border-slate-800 hover:border-sky-500/40'
        }`}
      >
        <Home className="h-3.5 w-3.5 flex-shrink-0" />
        {!isCompactOnly && (
          <span
            className={
              isLabeledForced
                ? 'text-[11px] font-bold tracking-tight'
                : 'hidden lg:inline text-[11px] font-bold tracking-tight'
            }
          >
            Dashboard
          </span>
        )}
      </button>

      {/* 2. PREVIOUS MODULE CONTROL (<) (Secondary Emphasis) */}
      <button
        type="button"
        id={`${id}-btn-prev`}
        onClick={handlePrevClick}
        aria-label={prevModule ? `Previous module: ${prevModule.name}` : 'Previous module'}
        title={
          prevModule
            ? `Previous module: ${prevModule.name} (${prevModule.navigation.targetTab})`
            : 'Navigate to previous module'
        }
        className={`h-8 min-w-[32px] inline-flex items-center justify-center rounded-lg text-xs font-mono transition-all duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-1 focus-visible:ring-offset-slate-950 ${
          isCompactOnly
            ? 'px-2'
            : isLabeledForced
            ? 'px-2 gap-1'
            : 'px-2 sm:px-2.5 gap-1'
        } bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 border border-slate-800 hover:border-cyan-500/40 shadow-sm active:scale-95 cursor-pointer`}
      >
        <ChevronLeft className="h-3.5 w-3.5 flex-shrink-0 text-cyan-400" />
        {!isCompactOnly && prevModule && (
          <span
            className={`flex items-center gap-1 ${
              isLabeledForced ? 'inline-flex' : 'hidden md:inline-flex'
            }`}
          >
            <span className="text-[10px] text-slate-400 font-normal">Prev:</span>
            <span className="max-w-[85px] sm:max-w-[110px] truncate font-medium text-slate-200 text-[11px]">
              {prevModule.name}
            </span>
          </span>
        )}
      </button>

      {/* 3. COMPACT CURRENT MODULE INDICATOR (Visible on all screens with truncation) */}
      {showModuleIndicator && currentModule && (
        <div
          className="inline-flex items-center gap-1.5 h-8 px-2 rounded-lg bg-slate-950/80 border border-cyan-500/20 text-cyan-300 text-[11px] font-mono select-none"
          title={`Active Module: ${currentModule.name} [ID: ${currentModule.id}] (Step ${currentModuleIndex + 1} of ${realModules.length})`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse flex-shrink-0" />
          <span className="font-semibold text-slate-200 max-w-[70px] sm:max-w-[120px] md:max-w-[160px] truncate text-[11px]">
            {currentModule.name}
          </span>
          {currentModuleIndex >= 0 && (
            <span className="text-slate-500 text-[10px] hidden xs:inline">
              ({currentModuleIndex + 1}/{realModules.length})
            </span>
          )}
        </div>
      )}

      {/* 4. NEXT MODULE CONTROL (>) (Secondary Emphasis) */}
      <button
        type="button"
        id={`${id}-btn-next`}
        onClick={handleNextClick}
        aria-label={nextModule ? `Next module: ${nextModule.name}` : 'Next module'}
        title={
          nextModule
            ? `Next module: ${nextModule.name} (${nextModule.navigation.targetTab})`
            : 'Navigate to next module'
        }
        className={`h-8 min-w-[32px] inline-flex items-center justify-center rounded-lg text-xs font-mono transition-all duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-1 focus-visible:ring-offset-slate-950 ${
          isCompactOnly
            ? 'px-2'
            : isLabeledForced
            ? 'px-2 gap-1'
            : 'px-2 sm:px-2.5 gap-1'
        } bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 border border-slate-800 hover:border-cyan-500/40 shadow-sm active:scale-95 cursor-pointer`}
      >
        {!isCompactOnly && nextModule && (
          <span
            className={`flex items-center gap-1 ${
              isLabeledForced ? 'inline-flex' : 'hidden md:inline-flex'
            }`}
          >
            <span className="text-[10px] text-slate-400 font-normal">Next:</span>
            <span className="max-w-[85px] sm:max-w-[110px] truncate font-medium text-slate-200 text-[11px]">
              {nextModule.name}
            </span>
          </span>
        )}
        <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-cyan-400" />
      </button>

      {/* 5. UNIVERSAL ADVANCED & SYSTEM BUTTON FOR ACTIVE MODULE */}
      {showAdvancedSystem && currentModule && (
        <button
          type="button"
          id={`${id}-btn-advanced`}
          onClick={() => m2ModuleAdvancedSystemService.open(currentModule.id)}
          className="h-8 px-2 inline-flex items-center gap-1 rounded-lg text-xs font-mono transition-all duration-150 select-none bg-slate-900/80 hover:bg-slate-800 text-cyan-300 hover:text-white border border-slate-800 hover:border-cyan-500/40 shadow-sm active:scale-95 cursor-pointer"
          title={`Open Advanced & System technical information for ${currentModule.name}`}
          aria-label={`Advanced & System for ${currentModule.name}`}
        >
          <Settings2 className="h-3.5 w-3.5 text-cyan-400 flex-shrink-0" />
          <span className="hidden xl:inline text-[11px] font-medium">Advanced</span>
        </button>
      )}

      {/* 6. OPTIONAL COMPACT/LABELED MODE TOGGLE */}
      {showModeToggle && (
        <button
          type="button"
          onClick={toggleMode}
          className="h-8 w-8 inline-flex items-center justify-center rounded-lg bg-slate-900/60 hover:bg-slate-800 text-slate-400 hover:text-cyan-300 border border-slate-800/80 transition-all cursor-pointer text-[10px]"
          title={`Switch navigation mode (Current: ${internalMode.toUpperCase()})`}
          aria-label="Toggle compact/labeled navigation mode"
        >
          <Tag className="w-3 h-3" />
        </button>
      )}
    </nav>
  );
};
