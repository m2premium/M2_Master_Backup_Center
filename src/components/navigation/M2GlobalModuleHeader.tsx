// src/components/navigation/M2GlobalModuleHeader.tsx
// M2 MASTER — AUTHORITATIVE GLOBAL MODULE NAVIGATION HEADER
// Enforces persistent top-level module navigation: [LEFT: Home] [CENTER: Active Module Name] [RIGHT: Back / Next]
// Complies with M2 Global Navigation Standard across all registered modules.

import React, { useMemo, useState, useEffect } from 'react';
import { Home, ChevronLeft, ChevronRight, Layers, ExternalLink, Lock } from 'lucide-react';
import { m2AuthoritativeModuleRegistryService } from '../../services/m2AuthoritativeModuleRegistryService';
import { m2VisibilityEngine } from '../../services/m2VisibilityEngine';
import { AuthoritativeRealModule } from '../../types/m2AuthoritativeRegistryTypes';
import { m2ModuleSkinControllerService, ModuleSkin } from '../../services/m2ModuleSkinControllerService';
import { m2UiSoundService } from '../../services/m2UiSoundService';
import { m2ParentNavigationService } from '../../services/m2ParentNavigationService';

export interface M2GlobalModuleHeaderProps {
  /** The current active module targetTab or ID */
  activeTab?: string;
  /** Primary callback to switch modules */
  setActiveTab?: (targetTab: string) => void;
  /** Custom additional styling classes */
  className?: string;
  /** Custom ID for testing or DOM targeting */
  id?: string;
  /** Optional custom Home callback */
  onNavigateHome?: () => void;
  /** Optional interceptor for previous module */
  onNavigatePrev?: (module: AuthoritativeRealModule) => void;
  /** Optional interceptor for next module */
  onNavigateNext?: (module: AuthoritativeRealModule) => void;
  /** Whether the header is locked permanently in the platform architecture */
  isLocked?: boolean;
}

export const M2GlobalModuleHeader: React.FC<M2GlobalModuleHeaderProps> = ({
  activeTab = 'dashboard',
  setActiveTab,
  className = '',
  id = 'm2-global-module-nav-header',
  onNavigateHome,
  onNavigatePrev,
  onNavigateNext,
  isLocked = true,
}) => {
  // Authoritative visible real modules list from registry + visibility engine
  const getVisibleRealModules = () =>
    m2AuthoritativeModuleRegistryService
      .getAllRealModules()
      .filter(
        (m) =>
          m.navigation?.visibleInNavbar !== false &&
          m2VisibilityEngine.isModuleVisible(m.id) &&
          m2VisibilityEngine.isNavbarVisible(m.id)
      );

  const [realModules, setRealModules] = useState<AuthoritativeRealModule[]>(() => {
    try {
      return getVisibleRealModules();
    } catch {
      return [];
    }
  });

  // Track active skin (JARVIS vs M2 DEFAULT)
  const [skin, setSkin] = useState<ModuleSkin>(() =>
    m2ModuleSkinControllerService.getSkin(activeTab)
  );

  useEffect(() => {
    setSkin(m2ModuleSkinControllerService.getSkin(activeTab));
    const unsubSkin = m2ModuleSkinControllerService.subscribe(() => {
      setSkin(m2ModuleSkinControllerService.getSkin(activeTab));
    });
    return unsubSkin;
  }, [activeTab]);

  // Reactive subscription to registry and visibility engine updates
  useEffect(() => {
    const refresh = () => {
      try {
        setRealModules(getVisibleRealModules());
      } catch {
        // preserve existing
      }
    };
    const unsubReg = m2AuthoritativeModuleRegistryService.subscribe(refresh);
    const unsubVis = m2VisibilityEngine.subscribe(refresh);
    return () => {
      unsubReg();
      unsubVis();
    };
  }, []);

  // Compute active module index with intelligent alias resolution
  const activeModuleIndex = useMemo(() => {
    if (!activeTab || realModules.length === 0) return 0;
    const target = activeTab.toLowerCase().trim();

    // Direct match by targetTab or ID
    let idx = realModules.findIndex(
      (m) =>
        m.navigation?.targetTab?.toLowerCase() === target ||
        m.id?.toLowerCase() === target ||
        (target === 'dashboard' && (m.id === 'MOD-DASH' || m.navigation?.targetTab === 'dashboard'))
    );
    if (idx !== -1) return idx;

    // Fuzzy matching for aliases and prefixes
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

  const currentModule = realModules[activeModuleIndex] || null;

  // Resolved clean active module name
  const activeModuleName = useMemo(() => {
    if (currentModule) return currentModule.name;
    const clean = activeTab.replace(/^m2-/, '').replace(/-/g, ' ');
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  }, [currentModule, activeTab]);

  // Sequential previous module (wraps to end if at start)
  const prevModule = useMemo<AuthoritativeRealModule | null>(() => {
    if (realModules.length === 0) return null;
    if (activeModuleIndex <= 0) {
      return realModules[realModules.length - 1];
    }
    return realModules[activeModuleIndex - 1];
  }, [realModules, activeModuleIndex]);

  // Sequential next module (wraps to start if at end)
  const nextModule = useMemo<AuthoritativeRealModule | null>(() => {
    if (realModules.length === 0) return null;
    if (activeModuleIndex >= realModules.length - 1) {
      return realModules[0];
    }
    return realModules[activeModuleIndex + 1];
  }, [realModules, activeModuleIndex]);

  const isHomeActive =
    activeTab.toLowerCase().trim() === 'dashboard' ||
    activeTab.toLowerCase().trim() === 'mod-dash' ||
    currentModule?.id === 'MOD-DASH' ||
    currentModule?.navigation?.targetTab === 'dashboard';

  // Navigation action handlers — Instantaneous zero-latency dispatch
  const handleHomeClick = () => {
    if (onNavigateHome) {
      onNavigateHome();
    } else if (setActiveTab) {
      setActiveTab('dashboard');
    }
    try {
      m2UiSoundService.playClick();
    } catch {}
  };

  const handlePrevClick = () => {
    if (!prevModule) return;
    if (onNavigatePrev) {
      onNavigatePrev(prevModule);
    } else {
      const sysResult = m2ParentNavigationService.executeSystemBack('VISIBLE_BACK_BUTTON');
      if (!sysResult.handled && setActiveTab) {
        setActiveTab(prevModule.navigation.targetTab);
      }
    }
    try {
      m2UiSoundService.playClick();
    } catch {}
  };

  const handleNextClick = () => {
    if (!nextModule) return;
    if (onNavigateNext) {
      onNavigateNext(nextModule);
    } else if (setActiveTab) {
      setActiveTab(nextModule.navigation.targetTab);
    }
    try {
      m2UiSoundService.playClick();
    } catch {}
  };

  const isJarvis = skin === 'JARVIS';

  return (
    <header
      id={id}
      data-testid="m2-global-module-nav-header"
      data-m2-module-nav="true"
      data-locked={isLocked ? 'true' : 'false'}
      data-permanent="true"
      data-non-removable="true"
      aria-label="Global Module Navigation Header"
      className={`w-full transition-all select-none ${className}`}
    >
      <div
        className="flex items-center justify-between h-10 sm:h-11 px-2.5 sm:px-4 rounded-xl border-2 border-rose-500/80 bg-gradient-to-r from-rose-950/95 via-red-950/90 to-rose-950/95 shadow-[0_0_16px_rgba(244,63,94,0.35)] backdrop-blur-xl text-rose-100 transition-all"
      >
        {/* ================================================================= */}
        {/* LEFT: Home Icon Control (Navigates to Authoritative Dashboard)     */}
        {/* ================================================================= */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            id={`${id}-btn-home`}
            data-testid="global-nav-btn-home"
            onClick={handleHomeClick}
            aria-label="Return to M2 Global Dashboard"
            title="Home — Instant return to M2 Global Dashboard"
            className={`h-8 sm:h-8.5 px-2.5 sm:px-3 inline-flex items-center gap-1.5 rounded-lg text-xs font-mono font-bold transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 active:scale-95 ${
              isHomeActive
                ? 'bg-rose-600 text-white shadow-[0_0_14px_rgba(244,63,94,0.8)] font-black border border-rose-400'
                : 'bg-rose-950/80 hover:bg-rose-900/90 text-rose-200 hover:text-white border border-rose-600/70 hover:border-rose-400'
            }`}
          >
            <Home className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline text-xs font-bold tracking-tight">Home</span>
          </button>
        </div>

        {/* ================================================================= */}
        {/* CENTER: Prominent Active Module Name & Red Glow Indicator          */}
        {/* ================================================================= */}
        <div className="flex-1 flex items-center justify-center px-2 min-w-0 text-center">
          <div className="flex items-center gap-1.5 sm:gap-2 max-w-full truncate">
            <span className="relative flex h-3.5 w-3.5 items-center justify-center shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-95 duration-1000" />
              <span className="absolute inline-flex h-5 w-5 rounded-full bg-rose-500/35 animate-pulse" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-400 shadow-[0_0_14px_rgba(244,63,94,1)] ring-2 ring-rose-300/80" />
            </span>
            <span
              id={`${id}-active-module-name`}
              data-testid="global-nav-active-module-name"
              className="font-mono font-black text-xs sm:text-sm tracking-wider uppercase truncate text-rose-100 drop-shadow-[0_0_10px_rgba(244,63,94,0.6)]"
              title={`Active Module: ${activeModuleName} (ID: ${currentModule?.id || 'CORE'})`}
            >
              {activeModuleName}
            </span>
          </div>
        </div>

        {/* ================================================================= */}
        {/* RIGHT: Back and Next Navigation Controls in Red Theme             */}
        {/* ================================================================= */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Back Navigation Button */}
          <button
            type="button"
            id={`${id}-btn-back`}
            data-testid="global-nav-btn-back"
            onClick={handlePrevClick}
            aria-label={prevModule ? `Previous module: ${prevModule.name}` : 'Previous module'}
            title={
              prevModule
                ? `Back: ${prevModule.name} (${prevModule.navigation.targetTab})`
                : 'Navigate to previous module'
            }
            className="h-8 sm:h-8.5 px-2 sm:px-2.5 inline-flex items-center gap-1 rounded-lg text-xs font-mono font-semibold transition-all duration-150 select-none bg-rose-950/80 hover:bg-rose-900/90 text-rose-200 hover:text-white border border-rose-600/70 hover:border-rose-400 shadow-sm active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            <ChevronLeft className="h-4 w-4 shrink-0 text-rose-300" />
            <span className="hidden md:inline text-xs font-semibold">Back</span>
          </button>

          {/* Next Navigation Button */}
          <button
            type="button"
            id={`${id}-btn-next`}
            data-testid="global-nav-btn-next"
            onClick={handleNextClick}
            aria-label={nextModule ? `Next module: ${nextModule.name}` : 'Next module'}
            title={
              nextModule
                ? `Next: ${nextModule.name} (${nextModule.navigation.targetTab})`
                : 'Navigate to next module'
            }
            className="h-8 sm:h-8.5 px-2 sm:px-2.5 inline-flex items-center gap-1 rounded-lg text-xs font-mono font-semibold transition-all duration-150 select-none bg-rose-950/80 hover:bg-rose-900/90 text-rose-200 hover:text-white border border-rose-600/70 hover:border-rose-400 shadow-sm active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            <span className="hidden md:inline text-xs font-semibold">Next</span>
            <ChevronRight className="h-4 w-4 shrink-0 text-rose-300" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default M2GlobalModuleHeader;
