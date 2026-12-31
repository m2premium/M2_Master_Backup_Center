import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Maximize2,
  Minimize2,
  X,
  Menu,
  Smartphone,
  Tablet,
  Laptop,
  Monitor,
  RotateCw,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Eye,
  ChevronDown,
  ChevronUp,
  Palette,
} from 'lucide-react';
import { NavigationGroup, NavigationGroupId, NavigationItem, AISearchResult } from '../types';
import { EnterpriseAccordionNav } from './EnterpriseAccordionNav';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { m2ModuleSkinControllerService } from '../services/m2ModuleSkinControllerService';
import { m2ParentNavigationService } from '../services/m2ParentNavigationService';
import { M2GlobalModuleHeader } from './navigation/M2GlobalModuleHeader';
import { m2VisibilityEngine } from '../services/m2VisibilityEngine';
import { BACK_PRIORITY, useM2BackLayer } from '../hooks/useM2BackHandler';

export type ViewportMode = 'auto' | 'android' | 'tab' | 'window' | 'fullscreen' | 'simulator';

export type ScreenBreakpointTier = 'mobile' | 'tablet' | 'desktop' | 'ultrawide';
export type DisplayDensityTier = 'compact' | 'standard' | 'spacious';

interface ScreenViewportFrameProps {
  currentMode: ViewportMode;
  onModeChange: (mode: ViewportMode) => void;
  children: React.ReactNode;
  navigationGroups?: NavigationGroup[];
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
  expandedGroupId?: NavigationGroupId | string;
  setExpandedGroupId?: (id: NavigationGroupId) => void;
  onOpenWorkspaceWindow?: (item: NavigationItem) => void;
  isNavCollapsed?: boolean;
  setIsNavCollapsed?: (collapsed: boolean) => void;
  searchResults?: AISearchResult[];
  onSelectSearchResult?: (result: AISearchResult) => void;
  onPerformAiQuery?: (query: string) => Promise<string>;
  lockViewportDesktop?: boolean;
}

type DevicePresetKey = 'IPHONE_STD' | 'IPHONE_MAX' | 'IPAD_AIR' | 'IPAD_PRO' | 'MACBOOK' | 'DESKTOP_FHD' | 'ULTRAWIDE_4K' | 'FLUID';

interface DevicePresetSpec {
  id: DevicePresetKey;
  name: string;
  category: 'mobile' | 'tablet' | 'desktop' | 'ultrawide' | 'fluid';
  width: number;
  height: number;
  dpr: number;
  icon: React.ReactNode;
}

const DEVICE_PRESET_SPECS: DevicePresetSpec[] = [
  {
    id: 'IPHONE_STD',
    name: 'iPhone 15 / Galaxy S24',
    category: 'mobile',
    width: 393,
    height: 852,
    dpr: 3,
    icon: <Smartphone className="h-3.5 w-3.5" />,
  },
  {
    id: 'IPHONE_MAX',
    name: 'iPhone 15 Pro Max',
    category: 'mobile',
    width: 430,
    height: 932,
    dpr: 3,
    icon: <Smartphone className="h-3.5 w-3.5" />,
  },
  {
    id: 'IPAD_AIR',
    name: 'iPad Air 11"',
    category: 'tablet',
    width: 820,
    height: 1180,
    dpr: 2,
    icon: <Tablet className="h-3.5 w-3.5" />,
  },
  {
    id: 'IPAD_PRO',
    name: 'iPad Pro 12.9"',
    category: 'tablet',
    width: 1024,
    height: 1366,
    dpr: 2,
    icon: <Tablet className="h-3.5 w-3.5" />,
  },
  {
    id: 'MACBOOK',
    name: 'MacBook Pro 14"',
    category: 'desktop',
    width: 1512,
    height: 982,
    dpr: 2,
    icon: <Laptop className="h-3.5 w-3.5" />,
  },
  {
    id: 'DESKTOP_FHD',
    name: 'Standard Desktop (1080p)',
    category: 'desktop',
    width: 1920,
    height: 1080,
    dpr: 1,
    icon: <Monitor className="h-3.5 w-3.5" />,
  },
  {
    id: 'ULTRAWIDE_4K',
    name: '4K Ultra-Wide Studio',
    category: 'ultrawide',
    width: 2560,
    height: 1440,
    dpr: 1,
    icon: <Monitor className="h-3.5 w-3.5" />,
  },
  {
    id: 'FLUID',
    name: '100% Fluid Screen',
    category: 'fluid',
    width: 0,
    height: 0,
    dpr: 1,
    icon: <Maximize2 className="h-3.5 w-3.5" />,
  },
];

export const ScreenViewportFrame: React.FC<ScreenViewportFrameProps> = ({
  currentMode,
  onModeChange,
  children,
  navigationGroups,
  activeTab = 'dashboard',
  setActiveTab,
  expandedGroupId = 'NAV-001',
  setExpandedGroupId,
  onOpenWorkspaceWindow,
  isNavCollapsed = false,
  setIsNavCollapsed,
  searchResults = [],
  onSelectSearchResult,
  onPerformAiQuery,
  lockViewportDesktop = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({ width: 1280, height: 800 });
  const [breakpoint, setBreakpoint] = useState<ScreenBreakpointTier>('desktop');
  const [density, setDensity] = useState<DisplayDensityTier>('standard');
  const [zoomScale, setZoomScale] = useState<number>(100);
  const [isToolbarCollapsed, setIsToolbarCollapsed] = useState<boolean>(true);
  const [isZenActive, setIsZenActive] = useState<boolean>(false);

  // Role-aware developer control gate via centralized presentation management
  const [canViewDevControls, setCanViewDevControls] = useState<boolean>(() =>
    m2VisibilityEngine.canViewTechnicalControls()
  );

  useEffect(() => {
    const unsub = m2VisibilityEngine.subscribe(() => {
      setCanViewDevControls(m2VisibilityEngine.canViewTechnicalControls());
    });
    return unsub;
  }, []);

  // Development/diagnostic viewport indicator (hidden from normal users)
  const [isDebugMode] = useState<boolean>(() => {
    try {
      return (
        window.localStorage.getItem('m2_debug_viewport') === 'true' ||
        window.location.search.includes('debug_viewport=true')
      );
    } catch {
      return false;
    }
  });

  // Live Simulator States (accessible only in authorized developer mode)
  const [isSimulatorOpen, setIsSimulatorOpen] = useState<boolean>(false);
  const [activeDevicePreset, setActiveDevicePreset] = useState<DevicePresetKey>('FLUID');
  const [isLandscape, setIsLandscape] = useState<boolean>(false);
  const [simulatorScale, setSimulatorScale] = useState<number>(85);
  const [showDeviceBezel, setShowDeviceBezel] = useState<boolean>(false);

  // Fullscreen specific states
  const [isFullscreenActive, setIsFullscreenActive] = useState<boolean>(false);
  const [isFullscreenNavOpen, setIsFullscreenNavOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  // Authoritative Module Navigation & Sequential Prev/Next Resolution
  const realModules = useMemo(() => {
    try {
      return m2AuthoritativeModuleRegistryService.getAllRealModules();
    } catch {
      return [];
    }
  }, []);

  const currentModuleIndex = useMemo(() => {
    if (!activeTab || realModules.length === 0) return -1;
    const target = activeTab.toLowerCase().trim();
    return realModules.findIndex(
      (m) =>
        m.navigation.targetTab.toLowerCase() === target ||
        m.id.toLowerCase() === target ||
        (target === 'dashboard' && m.id === 'MOD-DASH')
    );
  }, [realModules, activeTab]);

  const currentModule = currentModuleIndex >= 0 ? realModules[currentModuleIndex] : null;

  // Dynamic Skin preference subscription for current active module
  const [currentSkinClass, setCurrentSkinClass] = useState<string>(() =>
    m2ModuleSkinControllerService.getSkinCssClass(activeTab)
  );
  const [isJarvis, setIsJarvis] = useState<boolean>(() =>
    m2ModuleSkinControllerService.getSkin(activeTab) === 'JARVIS'
  );
  const [isCopper, setIsCopper] = useState<boolean>(() =>
    m2ModuleSkinControllerService.getSkin(activeTab) === 'COPPER'
  );
  const [isAzure, setIsAzure] = useState<boolean>(() =>
    m2ModuleSkinControllerService.getSkin(activeTab) === 'AZURE'
  );
  const [isViolet, setIsViolet] = useState<boolean>(() =>
    m2ModuleSkinControllerService.getSkin(activeTab) === 'VIOLET'
  );
  const [isSolar, setIsSolar] = useState<boolean>(() =>
    m2ModuleSkinControllerService.getSkin(activeTab) === 'SOLAR'
  );
  const [isGolden, setIsGolden] = useState<boolean>(() => {
    const s = m2ModuleSkinControllerService.getSkin(activeTab);
    return s === 'GOLDEN' || s === 'DEFAULT';
  });

  useEffect(() => {
    setCurrentSkinClass(m2ModuleSkinControllerService.getSkinCssClass(activeTab));
    const cur = m2ModuleSkinControllerService.getSkin(activeTab);
    setIsJarvis(cur === 'JARVIS');
    setIsCopper(cur === 'COPPER');
    setIsAzure(cur === 'AZURE');
    setIsViolet(cur === 'VIOLET');
    setIsSolar(cur === 'SOLAR');
    setIsGolden(cur === 'GOLDEN' || cur === 'DEFAULT');
    const unsubscribe = m2ModuleSkinControllerService.subscribe(() => {
      setCurrentSkinClass(m2ModuleSkinControllerService.getSkinCssClass(activeTab));
      const updated = m2ModuleSkinControllerService.getSkin(activeTab);
      setIsJarvis(updated === 'JARVIS');
      setIsCopper(updated === 'COPPER');
      setIsAzure(updated === 'AZURE');
      setIsViolet(updated === 'VIOLET');
      setIsSolar(updated === 'SOLAR');
      setIsGolden(updated === 'GOLDEN' || updated === 'DEFAULT');
    });
    return () => unsubscribe();
  }, [activeTab]);

  // Synchronize Global Parent Navigation Rule & scroll restoration with activeTab
  useEffect(() => {
    if (setActiveTab) {
      m2ParentNavigationService.bindTabNavigator(setActiveTab);
    }
    m2ParentNavigationService.syncActiveTab(activeTab);

    const frameId = requestAnimationFrame(() => {
      m2ParentNavigationService.restoreScrollForTab(activeTab);
    });
    return () => cancelAnimationFrame(frameId);
  }, [activeTab, setActiveTab]);

  // Bind viewport scroll capture & restore for step-by-step Back/Forward preservation
  useEffect(() => {
    return m2ParentNavigationService.bindScrollHandlers(
      () => {
        const el = shellRef.current;
        if (el && el.scrollHeight > el.clientHeight) {
          return { scrollTop: el.scrollTop, scrollLeft: el.scrollLeft };
        }
        const mainEl = el?.closest('main') as HTMLElement | null;
        if (mainEl) {
          return { scrollTop: mainEl.scrollTop, scrollLeft: mainEl.scrollLeft };
        }
        return {
          scrollTop: typeof window !== 'undefined' ? window.scrollY : 0,
          scrollLeft: typeof window !== 'undefined' ? window.scrollX : 0,
        };
      },
      (snap) => {
        const el = shellRef.current;
        if (el && el.scrollHeight > el.clientHeight) {
          el.scrollTop = snap.scrollTop;
          el.scrollLeft = snap.scrollLeft;
        }
        const mainEl = el?.closest('main') as HTMLElement | null;
        if (mainEl) {
          mainEl.scrollTop = snap.scrollTop;
          mainEl.scrollLeft = snap.scrollLeft;
        }
      }
    );
  }, []);

  // Dynamic screen geometry detection & Auto Responsive adaptation (ResizeObserver + Window Listeners)
  useEffect(() => {
    if (!containerRef.current) return;
    let rAFId: number | null = null;

    const observer = new ResizeObserver((entries) => {
      if (rAFId) cancelAnimationFrame(rAFId);
      rAFId = requestAnimationFrame(() => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          const roundedW = Math.round(width) || window.innerWidth;
          const roundedH = Math.round(height) || window.innerHeight;

          setDimensions((prev) => {
            if (prev.width === roundedW && prev.height === roundedH) return prev;
            return { width: roundedW, height: roundedH };
          });

          let newBp: ScreenBreakpointTier = 'desktop';
          if (roundedW < 640) {
            newBp = 'mobile';
          } else if (roundedW < 1024) {
            newBp = 'tablet';
          } else if (roundedW < 1600) {
            newBp = 'desktop';
          } else {
            newBp = 'ultrawide';
          }
          setBreakpoint((prev) => (prev === newBp ? prev : newBp));

          // Background System Intelligence: Propagate to authoritative Visibility Engine
          m2VisibilityEngine.updateScreenAdaptation({
            width: roundedW,
            height: roundedH,
            breakpoint: newBp,
            orientation: roundedW >= roundedH ? 'landscape' : 'portrait',
            isTouchDevice: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
            pixelRatio: window.devicePixelRatio || 1,
          });
        }
      });
    });

    observer.observe(containerRef.current);

    const handleWindowResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setDimensions({ width: w, height: h });
      let newBp: ScreenBreakpointTier = 'desktop';
      if (w < 640) newBp = 'mobile';
      else if (w < 1024) newBp = 'tablet';
      else if (w < 1600) newBp = 'desktop';
      else newBp = 'ultrawide';
      setBreakpoint(newBp);

      m2VisibilityEngine.updateScreenAdaptation({
        width: w,
        height: h,
        breakpoint: newBp,
        orientation: w >= h ? 'landscape' : 'portrait',
        isTouchDevice: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
        pixelRatio: window.devicePixelRatio || 1,
      });
    };

    window.addEventListener('resize', handleWindowResize);
    window.addEventListener('orientationchange', handleWindowResize);

    return () => {
      if (rAFId) cancelAnimationFrame(rAFId);
      observer.disconnect();
      window.removeEventListener('resize', handleWindowResize);
      window.removeEventListener('orientationchange', handleWindowResize);
    };
  }, []);

  const handleCancelFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    setIsFullscreenActive(false);
    onModeChange('auto');
  };

  useM2BackLayer(isZenActive, {
    id: 'viewport-zen-mode',
    priority: BACK_PRIORITY.FULLSCREEN + 1,
    label: 'Zen Mode',
    handler: () => {
      setIsZenActive(false);
      return true;
    },
  });

  useM2BackLayer(currentMode === 'fullscreen' || isFullscreenActive, {
    id: 'viewport-fullscreen-mode',
    priority: BACK_PRIORITY.FULLSCREEN,
    label: 'Fullscreen Mode',
    handler: () => {
      handleCancelFullscreen();
      return true;
    },
  });

  // Density CSS wrapper
  const getDensityClass = () => {
    switch (density) {
      case 'compact':
        return 'text-xs [&_.p-6]:p-3.5 [&_.p-5]:p-3 [&_.gap-6]:gap-3 [&_.gap-4]:gap-2 [&_.space-y-6]:space-y-3';
      case 'spacious':
        return 'text-sm [&_.p-4]:p-6 [&_.p-5]:p-7 [&_.gap-4]:gap-6 [&_.space-y-4]:space-y-6';
      case 'standard':
      default:
        return 'text-xs sm:text-sm';
    }
  };

  const selectedPreset = DEVICE_PRESET_SPECS.find((p) => p.id === activeDevicePreset) || DEVICE_PRESET_SPECS[0];
  const activeSimWidth = isLandscape ? selectedPreset.height : selectedPreset.width;
  const activeSimHeight = isLandscape ? selectedPreset.width : selectedPreset.height;

  // Render Fullscreen View
  if (currentMode === 'fullscreen' || isFullscreenActive) {
    return (
      <div
        className={`fixed inset-0 z-50 overflow-x-hidden overflow-y-auto flex flex-col custom-scrollbar ${
          isCopper
            ? 'bg-[#0F0705]'
            : isAzure
            ? 'bg-[#030B1C]'
            : isViolet
            ? 'bg-[#0D041C]'
            : isSolar
            ? 'bg-[#0B0603]'
            : isGolden
            ? 'bg-[#070503]'
            : 'bg-[#030C18]'
        }`}
      >
        {/* Floating exit & nav bar */}
        <div
          className={`m2-module-header border-b px-4 py-2 flex items-center justify-between text-xs shrink-0 shadow-lg overflow-x-auto no-scrollbar gap-2 transition-colors duration-75 ${
            isJarvis
              ? 'bg-gradient-to-r from-[#020a16] via-[#031326] to-[#020a16] border-cyan-400/40 shadow-[0_4px_14px_rgba(6,182,212,0.2)] text-cyan-200'
              : isCopper
              ? 'bg-gradient-to-r from-[#0F0705] via-[#1C0D0A] to-[#0F0705] border-orange-500/40 shadow-[0_4px_14px_rgba(234,88,12,0.2)] text-orange-100'
              : isAzure
              ? 'bg-gradient-to-r from-[#030B1C] via-[#061635] to-[#030B1C] border-sky-400/45 shadow-[0_4px_14px_rgba(14,165,233,0.25)] text-sky-100'
              : isViolet
              ? 'bg-gradient-to-r from-[#0D041C] via-[#1A0836] to-[#0D041C] border-purple-400/45 shadow-[0_4px_14px_rgba(168,85,247,0.25)] text-purple-100'
              : isSolar
              ? 'bg-gradient-to-r from-[#0B0603] via-[#1B0C04] to-[#0B0603] border-orange-400/45 shadow-[0_4px_14px_rgba(249,115,22,0.25)] text-orange-100'
              : isGolden
              ? 'bg-gradient-to-r from-[#070503] via-[#120c05] to-[#070503] border-amber-500/35 shadow-[0_4px_14px_rgba(245,158,11,0.16)] text-amber-100'
              : 'bg-slate-900 border-slate-800'
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsFullscreenNavOpen(!isFullscreenNavOpen)}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shadow cursor-pointer ${
                isFullscreenNavOpen
                  ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
              }`}
              title="Toggle Navigation Bar in Fullscreen"
            >
              <Menu className="w-4 h-4" />
              <span>{isFullscreenNavOpen ? 'Hide Nav' : 'Show Nav'}</span>
            </button>

            <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs font-bold">
              <Maximize2 className="w-4 h-4 animate-pulse text-indigo-400" />
              <span>FULLSCREEN SCREEN ADAPTIVE MODE</span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Debug diagnostic indicator (Authorized Debug mode only) */}
            {canViewDevControls && isDebugMode && (
              <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800 font-mono text-[11px] text-slate-300">
                <span>{dimensions.width} × {dimensions.height}px</span>
                <span className="text-cyan-400 uppercase">({breakpoint})</span>
              </div>
            )}

            <button
              onClick={handleCancelFullscreen}
              className="px-3 py-1.5 bg-rose-600/90 hover:bg-rose-500 text-white rounded-xl font-bold flex items-center gap-1.5 transition-all text-xs shadow cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Exit Fullscreen</span>
            </button>
          </div>
        </div>

        {/* Content Area with Allowed Navigation Sidebar */}
        <div className="flex flex-1 overflow-x-hidden overflow-y-auto relative w-full max-w-full min-w-0">
          {isFullscreenNavOpen && navigationGroups && setActiveTab && (
            <EnterpriseAccordionNav
              navigationGroups={navigationGroups}
              expandedGroupId={expandedGroupId as NavigationGroupId}
              setExpandedGroupId={setExpandedGroupId as (id: NavigationGroupId) => void}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onOpenWorkspaceWindow={onOpenWorkspaceWindow}
              isCollapsed={isNavCollapsed}
              setIsCollapsed={setIsNavCollapsed}
              searchResults={searchResults}
              onSelectSearchResult={onSelectSearchResult}
              onPerformAiQuery={onPerformAiQuery}
            />
          )}

          <div
            className={`flex-1 overflow-x-hidden overflow-y-auto p-0 sm:p-2 relative custom-scrollbar min-w-0 w-full max-w-full ${
              lockViewportDesktop ? 'lg:flex lg:flex-col lg:min-h-0 lg:overflow-hidden' : ''
            } ${
              isCopper
                ? 'bg-[#0F0705]'
                : isAzure
                ? 'bg-[#030B1C]'
                : isViolet
                ? 'bg-[#0D041C]'
                : isSolar
                ? 'bg-[#0B0603]'
                : isGolden
                ? 'bg-[#070503]'
                : 'bg-[#030C18]'
            }`}
          >
            <M2GlobalModuleHeader activeTab={activeTab} setActiveTab={setActiveTab} />
            <div
              ref={!isSimulatorOpen && (currentMode === 'fullscreen' || isFullscreenActive) ? shellRef : undefined}
              data-m2-scroll-mode="vertical"
              className={`m2-module-shell w-full max-w-full min-w-0 overflow-x-hidden overflow-y-auto overscroll-y-auto custom-scrollbar px-0 py-1 sm:px-2 sm:py-2 lg:px-3 lg:py-2.5 ${
                lockViewportDesktop ? 'lg:flex-1 lg:min-h-0 lg:overflow-hidden lg:flex lg:flex-col' : ''
              } ${getDensityClass()} ${currentSkinClass}`}
              style={{ zoom: zoomScale !== 100 ? `${zoomScale}%` : undefined }}
            >
              {children}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`w-full flex-1 min-h-0 relative flex flex-col ${
        isZenActive
          ? `fixed inset-0 z-50 p-2 sm:p-3 overflow-y-auto ${
              isCopper
                ? 'bg-[#0F0705]'
                : isAzure
                ? 'bg-[#030B1C]'
                : isViolet
                ? 'bg-[#0D041C]'
                : isSolar
                ? 'bg-[#0B0603]'
                : isGolden
                ? 'bg-[#070503]'
                : 'bg-[#030C18]'
            }`
          : 'p-0'
      }`}
    >


      {/* RENDER SIMULATOR FRAME (Authorized Developer Mode Only) OR FLUID AUTO-ADAPTING VIEWPORT (Default) */}
      {canViewDevControls && isDebugMode && isSimulatorOpen && selectedPreset.id !== 'FLUID' ? (
        <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 bg-slate-950/80 rounded-2xl border border-dashed border-sky-500/30 overflow-x-auto custom-scrollbar">
          <div className="text-center mb-3">
            <span className="text-xs font-mono text-sky-400 font-bold">
              Simulating: {selectedPreset.name} ({activeSimWidth} × {activeSimHeight}px at {simulatorScale}%)
            </span>
          </div>

          <div
            className={`relative shadow-2xl ${
              showDeviceBezel
                ? 'bg-slate-900 border-[10px] border-slate-800 rounded-[36px] p-2 ring-1 ring-slate-700/60 shadow-[0_0_50px_rgba(0,0,0,0.85)]'
                : 'border border-sky-500/40 rounded-xl'
            }`}
            style={{
              width: `${activeSimWidth}px`,
              maxWidth: '100%',
              transform: `scale(${simulatorScale / 100})`,
              transformOrigin: 'top center',
            }}
          >
            {/* Device Top Speaker / Camera Notch if Bezel is Active */}
            {showDeviceBezel && selectedPreset.category === 'mobile' && !isLandscape && (
              <div className="w-28 h-4 bg-slate-950 rounded-full mx-auto mb-2 flex items-center justify-center gap-2">
                <div className="w-2 h-2 rounded-full bg-slate-800" />
                <div className="w-2 h-2 rounded-full bg-blue-950 border border-blue-600/40" />
              </div>
            )}

            {/* Viewport Content Box */}
            <div
              className={`m2-module-shell bg-slate-950 overflow-y-auto overflow-x-hidden custom-scrollbar ${getDensityClass()} ${currentSkinClass}`}
              style={{
                height: `${Math.min(activeSimHeight, 780)}px`,
                borderRadius: showDeviceBezel ? '24px' : '8px',
              }}
            >
              {children}
            </div>
          </div>
        </div>
      ) : (
        /* FLUID DEFAULT AUTO-ADAPTING SCREEN VIEWPORT — standard vertical up & down scrolling */
        <div
          ref={shellRef}
          data-m2-scroll-mode="vertical"
          className={`flex-1 w-full relative min-h-0 flex flex-col max-w-full min-w-0 m2-module-shell overflow-x-hidden touch-pan-y overflow-y-auto overscroll-y-auto custom-scrollbar px-0 py-0.5 sm:px-2 sm:py-2 lg:px-3 lg:py-2.5 ${
            lockViewportDesktop ? 'lg:h-full lg:overflow-hidden' : ''
          } ${getDensityClass()} ${currentSkinClass}`}
          style={{
            zoom: zoomScale !== 100 ? `${zoomScale}%` : undefined,
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
};
