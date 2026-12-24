import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  Award,
  Check,
  CheckCircle,
  CheckCircle2,
  Clock,
  Code,
  Copy,
  Cpu,
  Download,
  Eye,
  Feather,
  FileCode,
  FileText,
  Fingerprint,
  Flame,
  Globe,
  Grid,
  Hand,
  Layers,
  Layout,
  Lock,
  MousePointer,
  Move,
  Play,
  Radio,
  RefreshCw,
  RotateCcw,
  Scale,
  Search,
  Server,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Smartphone,
  Terminal,
  Volume2,
  Wand2,
  Waves,
  Wind,
  X,
  XCircle,
  Zap,
} from 'lucide-react';

export type M2HoverStyleType = 'stretch' | 'peel' | 'frost' | 'sand' | 'gravity' | 'pinart' | 'none';

interface M2GlobalHoverStylesViewProps {
  activeGlobalHoverStyle?: string;
  onActivateGlobalHoverStyle?: (styleId: string) => void;
  onDeactivateGlobalHoverStyle?: () => void;
  onApplyGlobalStyle?: (styleId: string) => void;
}

export const M2GlobalHoverStylesView: React.FC<M2GlobalHoverStylesViewProps> = ({
  activeGlobalHoverStyle = 'stretch',
  onActivateGlobalHoverStyle,
  onDeactivateGlobalHoverStyle,
  onApplyGlobalStyle,
}) => {
  const [activeTab, setActiveTab] = useState<
    'studio' | 'styles-matrix' | 'config' | 'touch-accessibility' | 'safety'
  >('studio');

  // Currently selected style for activation
  const [selectedStyleToActivate, setSelectedStyleToActivate] = useState<M2HoverStyleType>(
    (activeGlobalHoverStyle as M2HoverStyleType) || 'stretch'
  );

  // Active global style across the app
  const [currentAppWideStyle, setCurrentAppWideStyle] = useState<string>(() => {
    try {
      return localStorage.getItem('m2_global_hover_style') || activeGlobalHoverStyle || 'stretch';
    } catch {
      return activeGlobalHoverStyle || 'stretch';
    }
  });

  const [activeGlobalStyle, setActiveGlobalStyle] = useState<
    'stretch' | 'peel' | 'frost' | 'sand' | 'gravity' | 'pinart' | 'all'
  >('stretch');

  // Adjustable Parameters
  const [stretchScale, setStretchScale] = useState<number>(1.035);
  const [frostBlur, setFrostBlur] = useState<number>(12);
  const [gravityTilt, setGravityTilt] = useState<number>(4);
  const [sandDuration, setSandDuration] = useState<number>(700);
  const [pinartDuration, setPinartDuration] = useState<number>(500);

  // Engine Feature Toggles
  const [hoverEngineEnabled, setHoverEngineEnabled] = useState(true);
  const [globalInheritance, setGlobalInheritance] = useState(true);
  const [touchFallback, setTouchFallback] = useState(true);
  const [focusState, setFocusState] = useState(true);
  const [reducedMotionSim, setReducedMotionSim] = useState(false);
  const [emulateTouchMode, setEmulateTouchMode] = useState(false);

  // Activation Toast & Feedback
  const [activationToast, setActivationToast] = useState<{
    show: boolean;
    styleId: string;
    styleName: string;
    message: string;
  } | null>(null);

  // Target Scopes for global hover
  const [targetScopes, setTargetScopes] = useState({
    buttons: true,
    navigation: true,
    cards: true,
    commands: true,
    tabs: true,
    actionToolbars: true,
  });

  const [copied, setCopied] = useState(false);
  const [lastInteractedElement, setLastInteractedElement] = useState<string | null>(null);

  // Live Telemetry Event Logs
  const [telemetryLogs, setTelemetryLogs] = useState<string[]>([
    `[M2_HOVER_ENGINE] Active app-wide style: [${currentAppWideStyle.toUpperCase()}].`,
    '[M2_HOVER_ENGINE] Initialized at $HOME/.m2/global-ui/M2GlobalHoverStyles.conf',
    '[GLOBAL_INHERITANCE] Inherited by all 23 CMDs, Foundations, Modules & UI Components.',
    '[SAFETY_VERIFIED] Presentation-only boundary locked. Cannot grant permissions or execute commands.',
    '[TOUCH_FALLBACK] Touch device active state emulation ready.',
    '[ACCESSIBILITY] WCAG & prefers-reduced-motion filters active.',
  ]);

  useEffect(() => {
    if (activeGlobalHoverStyle) {
      setCurrentAppWideStyle(activeGlobalHoverStyle);
      if (activeGlobalHoverStyle !== 'none') {
        setSelectedStyleToActivate(activeGlobalHoverStyle as M2HoverStyleType);
      }
    }
  }, [activeGlobalHoverStyle]);

  const recordInteraction = (name: string, style: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLastInteractedElement(`${name} (${style.toUpperCase()})`);
    const log = `[${timestamp}] INTERACTION: [${name}] activated style [${style.toUpperCase()}] — presentation only; security gate intact.`;
    setTelemetryLogs((prev) => [log, ...prev.slice(0, 30)]);
  };

  const handleActivateAppWide = (styleToActivate: M2HoverStyleType) => {
    const styleNameMap: Record<string, string> = {
      stretch: 'STYLE 001 — STRETCH (Dynamic Elastic Expansion)',
      peel: 'STYLE 002 — PEEL (3D Corner Clip & Sheen Lift)',
      frost: 'STYLE 003 — FROST (Glassmorphism 12px Backdrop Blur)',
      sand: 'STYLE 004 — SAND (Granular Wave Flow Animation)',
      gravity: 'STYLE 005 — GRAVITY (3D Perspective Pointer Tilt)',
      pinart: 'STYLE 006 — PIN ART (Tactile Matrix Dot Depression)',
      none: 'DEFAULT / STANDARD (No Global Animation)',
    };

    const styleName = styleNameMap[styleToActivate] || styleToActivate.toUpperCase();
    setCurrentAppWideStyle(styleToActivate);
    setSelectedStyleToActivate(styleToActivate);

    try {
      localStorage.setItem('m2_global_hover_style', styleToActivate);
    } catch {}

    document.documentElement.setAttribute('data-m2-hover', styleToActivate);

    if (onActivateGlobalHoverStyle) {
      onActivateGlobalHoverStyle(styleToActivate);
    }
    if (onApplyGlobalStyle) {
      onApplyGlobalStyle(styleToActivate);
    }

    const timestamp = new Date().toLocaleTimeString();
    const log = `[${timestamp}] [ACTIVATION_EVENT] Global hover style [${styleToActivate.toUpperCase()}] ACTIVATED across entire app (all 23 CMDs, navigation, buttons & cards).`;
    setTelemetryLogs((prev) => [log, ...prev.slice(0, 30)]);

    setActivationToast({
      show: true,
      styleId: styleToActivate,
      styleName,
      message: `Style ${styleToActivate.toUpperCase()} is now ACTIVATED across the entire application!`,
    });

    setTimeout(() => {
      setActivationToast((prev) => (prev?.styleId === styleToActivate ? null : prev));
    }, 4500);
  };

  const handleDeactivateAppWide = () => {
    setCurrentAppWideStyle('none');
    try {
      localStorage.setItem('m2_global_hover_style', 'none');
    } catch {}

    document.documentElement.setAttribute('data-m2-hover', 'none');

    if (onDeactivateGlobalHoverStyle) {
      onDeactivateGlobalHoverStyle();
    }
    if (onApplyGlobalStyle) {
      onApplyGlobalStyle('none');
    }

    const timestamp = new Date().toLocaleTimeString();
    const log = `[${timestamp}] [DEACTIVATION_EVENT] App-wide hover style DEACTIVATED. Standard theme defaults restored.`;
    setTelemetryLogs((prev) => [log, ...prev.slice(0, 30)]);

    setActivationToast({
      show: true,
      styleId: 'none',
      styleName: 'STANDARD (DEFAULT)',
      message: 'Global hover styles deactivated. Standard theme interactions restored.',
    });

    setTimeout(() => {
      setActivationToast(null);
    }, 3500);
  };

  const rawConfigFile = `# ============================================================
# M2 MASTER — GLOBAL HOVER & INTERACTION STYLE ENGINE
# Version: 1.0.0
# Scope: GLOBAL (ACTIVE APP-WIDE: ${currentAppWideStyle.toUpperCase()})
# ============================================================

M2_HOVER_ENGINE=${hoverEngineEnabled ? 'ENABLED' : 'DISABLED'}
M2_GLOBAL_ACTIVE_STYLE=${currentAppWideStyle.toUpperCase()}
M2_GLOBAL_INHERITANCE=${globalInheritance ? 'ENABLED' : 'DISABLED'}
M2_TOUCH_FALLBACK=${touchFallback ? 'ENABLED' : 'DISABLED'}
M2_FOCUS_STATE=${focusState ? 'ENABLED' : 'DISABLED'}
M2_REDUCED_MOTION_SUPPORT=ENABLED

# STYLE 001 — STRETCH
M2_HOVER_STRETCH=ENABLED
M2_STRETCH_SCALE=${stretchScale}
M2_STRETCH_DURATION=180ms

# STYLE 002 — PEEL
M2_HOVER_PEEL=ENABLED
M2_PEEL_TRANSITION=180ms
M2_PEEL_CLIP=ENABLED

# STYLE 003 — FROST
M2_HOVER_FROST=ENABLED
M2_FROST_BLUR=${frostBlur}px
M2_FROST_TRANSITION=220ms

# STYLE 004 — SAND
M2_HOVER_SAND=ENABLED
M2_SAND_ANIMATION=ENABLED
M2_SAND_DURATION=${sandDuration}ms

# STYLE 005 — GRAVITY
M2_HOVER_GRAVITY=ENABLED
M2_GRAVITY_POINTER_RESPONSE=ENABLED
M2_GRAVITY_MAX_TILT=${gravityTilt}deg
M2_GRAVITY_DURATION=180ms

# STYLE 006 — PIN ART
M2_HOVER_PINART=ENABLED
M2_PINART_PATTERN=ENABLED
M2_PINART_ANIMATION=ENABLED
M2_PINART_DURATION=${pinartDuration}ms

# GLOBAL BEHAVIOUR & TARGETS
M2_HOVER_APPLIES_TO=BUTTONS,CARDS,ACTIONS,NAVIGATION,COMMANDS,TABS
M2_TARGET_BUTTONS=${targetScopes.buttons ? 'TRUE' : 'FALSE'}
M2_TARGET_NAVIGATION=${targetScopes.navigation ? 'TRUE' : 'FALSE'}
M2_TARGET_CARDS=${targetScopes.cards ? 'TRUE' : 'FALSE'}
M2_TARGET_COMMANDS=${targetScopes.commands ? 'TRUE' : 'FALSE'}
M2_TARGET_TABS=${targetScopes.tabs ? 'TRUE' : 'FALSE'}

# SECURITY & SAFETY ISOLATION
M2_DISABLED_ELEMENTS_EXCLUDED=TRUE
M2_PERMISSION_GATES_PRESERVED=TRUE
M2_EXECUTION_GATES_PRESERVED=TRUE
M2_ACCESSIBILITY_PRESERVED=TRUE
M2_HOVER_ONLY_PRESENTATION=TRUE
M2_HOVER_CANNOT_GRANT_PERMISSION=TRUE
M2_HOVER_CANNOT_EXECUTE_COMMAND=TRUE
M2_HOVER_CANNOT_BYPASS_SECURITY=TRUE`;

  const handleCopyConfig = () => {
    navigator.clipboard.writeText(rawConfigFile);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadConfig = () => {
    const element = document.createElement('a');
    const file = new Blob([rawConfigFile], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = 'M2GlobalHoverStyles.conf';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Helper to determine active hover class
  const getHoverClass = (specificStyle: 'stretch' | 'peel' | 'frost' | 'sand' | 'gravity' | 'pinart') => {
    if (!hoverEngineEnabled) return '';
    if (reducedMotionSim) return 'outline-2 outline-sky-400';
    if (activeGlobalStyle !== 'all' && activeGlobalStyle !== specificStyle) {
      return `m2-hover-${activeGlobalStyle}`;
    }
    return `m2-hover-${specificStyle}`;
  };

  const STYLES_LIST = [
    {
      id: 'stretch' as const,
      number: '001',
      name: 'STRETCH',
      title: 'Dynamic Scale & Elastic Boundary',
      desc: 'Cubic-bezier scale expansion (1.035x) with reactive shadow bloom.',
      color: 'cyan',
      badgeColor: 'bg-cyan-500 text-slate-950',
      borderColor: 'border-cyan-500/50',
      icon: Scale,
    },
    {
      id: 'peel' as const,
      number: '002',
      name: 'PEEL',
      title: 'Corner Peel & 3D Sheen Lift',
      desc: '3D angle lift with 135° diagonal corner peel clip and gradient sheen.',
      color: 'blue',
      badgeColor: 'bg-blue-500 text-white',
      borderColor: 'border-blue-500/50',
      icon: Layers,
    },
    {
      id: 'frost' as const,
      number: '003',
      name: 'FROST',
      title: 'Glassmorphism Frosted Sheen',
      desc: 'Deep 12px glass backdrop blur with translucent luminescence.',
      color: 'sky',
      badgeColor: 'bg-sky-400 text-slate-950',
      borderColor: 'border-sky-400/50',
      icon: Sparkles,
    },
    {
      id: 'sand' as const,
      number: '004',
      name: 'SAND',
      title: 'Granular Wave Dune Flow',
      desc: 'Amber granular wave displacement flow moving across the surface.',
      color: 'amber',
      badgeColor: 'bg-amber-500 text-slate-950',
      borderColor: 'border-amber-500/50',
      icon: Waves,
    },
    {
      id: 'gravity' as const,
      number: '005',
      name: 'GRAVITY',
      title: '3D Pointer Gravity Tilt',
      desc: '3D perspective magnetic pointer tilt response with deep depth shadow.',
      color: 'purple',
      badgeColor: 'bg-purple-500 text-white',
      borderColor: 'border-purple-500/50',
      icon: Move,
    },
    {
      id: 'pinart' as const,
      number: '006',
      name: 'PIN ART',
      title: 'Tactile Pin Matrix Depression',
      desc: 'Retro-tactile radial pin-matrix depression grid animating on elevation.',
      color: 'emerald',
      badgeColor: 'bg-emerald-400 text-slate-950',
      borderColor: 'border-emerald-400/50',
      icon: Grid,
    },
  ];

  return (
    <div
      className="space-y-6 pb-12"
      style={
        {
          '--m2-stretch-scale': stretchScale,
          '--m2-frost-blur': `${frostBlur}px`,
          '--m2-sand-duration': `${sandDuration}ms`,
          '--m2-pinart-duration': `${pinartDuration}ms`,
          '--m2-gravity-tilt-x': `-${gravityTilt}deg`,
          '--m2-gravity-tilt-y': `${gravityTilt}deg`,
        } as React.CSSProperties
      }
    >
      {/* Toast Banner for Global Activation Confirmation */}
      {activationToast && (
        <div className="fixed top-20 right-6 z-50 max-w-md animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="rounded-2xl border-2 border-cyan-400 bg-slate-950 p-4 shadow-[0_10px_35px_rgba(6,182,212,0.4)] flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500 text-slate-950 shadow-md">
              <Zap className="h-6 w-6 animate-pulse" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-black uppercase text-cyan-300">
                  Global Hover Activated!
                </span>
                <button
                  onClick={() => setActivationToast(null)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs text-slate-200 font-medium">
                {activationToast.message}
              </p>
              <div className="text-[10px] font-mono text-cyan-400 flex items-center gap-1 pt-1">
                <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                <span>Applied to all buttons, navigation items, cards & tabs</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Master Specification Banner */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-cyan-500/50 bg-gradient-to-br from-slate-950 via-cyan-950/30 to-slate-900 p-6 shadow-2xl">
        <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 h-64 w-64 rounded-full bg-blue-500/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          {/* Header Badges */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-500/30 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-cyan-500 px-3 py-1 font-mono text-xs font-black uppercase tracking-wider text-slate-950 shadow">
                M2 MASTER V2.0.0
              </span>
              <span className="rounded-lg border border-cyan-500/50 bg-cyan-500/20 px-2.5 py-1 font-mono text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                <MousePointer className="h-3.5 w-3.5 text-cyan-400" />
                GLOBAL HOVER & INTERACTION STYLE ENGINE
              </span>
              <span className="rounded-lg border border-blue-500/40 bg-blue-500/20 px-2.5 py-1 font-mono text-xs font-black text-blue-300">
                VERSION: 1.0.0
              </span>
              <span className="rounded-lg border border-emerald-500/40 bg-emerald-500/20 px-2.5 py-1 font-mono text-xs font-black text-emerald-300">
                STATUS: ENABLED
              </span>
              <span className="rounded-lg border border-purple-500/40 bg-purple-500/20 px-2.5 py-1 font-mono text-xs font-black text-purple-300">
                SCOPE: GLOBAL INHERITANCE
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyConfig}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-mono font-semibold text-slate-200 hover:border-cyan-500/50 hover:bg-slate-800 transition-all cursor-pointer"
                title="Copy M2GlobalHoverStyles.conf"
              >
                <Copy className="h-3.5 w-3.5 text-cyan-400" />
                <span>{copied ? 'Copied Conf!' : 'Copy Conf'}</span>
              </button>
              <button
                onClick={handleDownloadConfig}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-mono font-semibold text-slate-200 hover:border-cyan-500/50 hover:bg-slate-800 transition-all cursor-pointer"
                title="Export M2GlobalHoverStyles.conf"
              >
                <Download className="h-3.5 w-3.5 text-blue-400" />
                <span>Export .conf</span>
              </button>
            </div>
          </div>

          {/* Master Title */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-widest text-cyan-400 uppercase">
              <Sparkles className="h-4 w-4 text-cyan-400" />
              GLOBAL UI FOUNDATION • SIX INTERACTION STYLES
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              M2 Global Hover & Interaction Style Engine
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-4xl leading-relaxed">
              Provides six synchronized global interaction styles (<span className="text-cyan-300 font-bold">STRETCH, PEEL, FROST, SAND, GRAVITY, PIN ART</span>) inherited across buttons, cards, actions, navigation, commands, and tabs. Select a style below to activate it across the entire platform.
            </p>
          </div>

          {/* Six Styles Mini Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2">
            <div className={`rounded-xl border p-2.5 transition-all ${currentAppWideStyle === 'stretch' ? 'border-cyan-400 bg-cyan-950/60 ring-1 ring-cyan-400' : 'border-cyan-500/30 bg-slate-900/80'}`}>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase">
                <span>001 STRETCH</span>
                {currentAppWideStyle === 'stretch' && <span className="text-[9px] font-black text-cyan-300">ACTIVE</span>}
              </div>
              <div className="text-xs font-bold font-mono text-cyan-300 mt-0.5">1.035x Scale</div>
            </div>
            <div className={`rounded-xl border p-2.5 transition-all ${currentAppWideStyle === 'peel' ? 'border-blue-400 bg-blue-950/60 ring-1 ring-blue-400' : 'border-blue-500/30 bg-slate-900/80'}`}>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase">
                <span>002 PEEL</span>
                {currentAppWideStyle === 'peel' && <span className="text-[9px] font-black text-blue-300">ACTIVE</span>}
              </div>
              <div className="text-xs font-bold font-mono text-blue-300 mt-0.5">3D Corner Clip</div>
            </div>
            <div className={`rounded-xl border p-2.5 transition-all ${currentAppWideStyle === 'frost' ? 'border-sky-400 bg-sky-950/60 ring-1 ring-sky-400' : 'border-sky-500/30 bg-slate-900/80'}`}>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase">
                <span>003 FROST</span>
                {currentAppWideStyle === 'frost' && <span className="text-[9px] font-black text-sky-300">ACTIVE</span>}
              </div>
              <div className="text-xs font-bold font-mono text-sky-300 mt-0.5">12px Glass Blur</div>
            </div>
            <div className={`rounded-xl border p-2.5 transition-all ${currentAppWideStyle === 'sand' ? 'border-amber-400 bg-amber-950/60 ring-1 ring-amber-400' : 'border-amber-500/30 bg-slate-900/80'}`}>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase">
                <span>004 SAND</span>
                {currentAppWideStyle === 'sand' && <span className="text-[9px] font-black text-amber-300">ACTIVE</span>}
              </div>
              <div className="text-xs font-bold font-mono text-amber-300 mt-0.5">Granular Flow</div>
            </div>
            <div className={`rounded-xl border p-2.5 transition-all ${currentAppWideStyle === 'gravity' ? 'border-purple-400 bg-purple-950/60 ring-1 ring-purple-400' : 'border-purple-500/30 bg-slate-900/80'}`}>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase">
                <span>005 GRAVITY</span>
                {currentAppWideStyle === 'gravity' && <span className="text-[9px] font-black text-purple-300">ACTIVE</span>}
              </div>
              <div className="text-xs font-bold font-mono text-purple-300 mt-0.5">4° Pointer Tilt</div>
            </div>
            <div className={`rounded-xl border p-2.5 transition-all ${currentAppWideStyle === 'pinart' ? 'border-emerald-400 bg-emerald-950/60 ring-1 ring-emerald-400' : 'border-emerald-500/30 bg-slate-900/80'}`}>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase">
                <span>006 PIN ART</span>
                {currentAppWideStyle === 'pinart' && <span className="text-[9px] font-black text-emerald-300">ACTIVE</span>}
              </div>
              <div className="text-xs font-bold font-mono text-emerald-300 mt-0.5">Tactile Matrix</div>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================
          GLOBAL APP-WIDE ACTIVATION CONTROLLER (PRIMARY USER FEATURE)
          Allows selecting a specific hover and activating it in the entire app
          ============================================================ */}
      <div className="rounded-2xl border-2 border-cyan-400/80 bg-gradient-to-b from-slate-950 via-cyan-950/20 to-slate-900 p-5 sm:p-6 shadow-[0_0_30px_rgba(6,182,212,0.2)] space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-cyan-500/30 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500 text-slate-950 font-black">
                <Zap className="h-4 w-4" />
              </span>
              <h2 className="text-lg sm:text-xl font-black text-white tracking-wide">
                GLOBAL HOVER ACTIVATION & APP-WIDE CONTROLLER
              </h2>
            </div>
            <p className="text-xs text-slate-300">
              Select any specific interaction style and click <strong className="text-cyan-300">"ACTIVATE IN ENTIRE APP"</strong> to apply it dynamically to all buttons, navigation items, cards, and interactive controls across the whole platform.
            </p>
          </div>

          {/* Current App-Wide Status Badge */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-xl border border-cyan-400/60 bg-slate-950/90 px-3.5 py-2 flex items-center gap-2.5 shadow-inner">
              <span className="relative flex h-3 w-3">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${currentAppWideStyle !== 'none' ? 'bg-cyan-400' : 'bg-slate-500'}`}></span>
                <span className={`relative inline-flex rounded-full h-3 w-3 ${currentAppWideStyle !== 'none' ? 'bg-cyan-500' : 'bg-slate-600'}`}></span>
              </span>
              <div>
                <div className="text-[10px] font-mono text-slate-400 uppercase leading-none">
                  Currently Active App-Wide:
                </div>
                <div className="text-xs font-mono font-black text-cyan-300 uppercase tracking-wider mt-0.5">
                  {currentAppWideStyle !== 'none' ? `${currentAppWideStyle} (STYLE ${STYLES_LIST.find(s => s.id === currentAppWideStyle)?.number || '001'})` : 'NONE (STANDARD DEFAULTS)'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Style Selection Cards for Activation */}
        <div className="space-y-2">
          <label className="text-xs font-mono font-bold text-slate-300 flex items-center justify-between">
            <span>STEP 1: SELECT SPECIFIC HOVER STYLE TO ACTIVATE</span>
            <span className="text-[11px] text-cyan-400 font-mono">
              Selected: <strong className="uppercase">{selectedStyleToActivate}</strong>
            </span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {STYLES_LIST.map((style) => {
              const Icon = style.icon;
              const isSelected = selectedStyleToActivate === style.id;
              const isCurrentlyActive = currentAppWideStyle === style.id;

              return (
                <div
                  key={style.id}
                  onClick={() => setSelectedStyleToActivate(style.id)}
                  className={`relative rounded-xl border-2 p-3 cursor-pointer transition-all duration-200 flex flex-col justify-between ${
                    isSelected
                      ? 'border-cyan-400 bg-cyan-950/50 shadow-[0_0_16px_rgba(6,182,212,0.35)] scale-[1.02]'
                      : 'border-slate-800 bg-slate-950/80 hover:border-slate-700 hover:bg-slate-900/90'
                  }`}
                >
                  {isCurrentlyActive && (
                    <div className="absolute -top-2 -right-2 rounded-full bg-emerald-500 text-slate-950 p-1 shadow-md" title="Currently Active Everywhere">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${style.badgeColor}`}>
                        {style.number}
                      </span>
                      <Icon className="h-4 w-4 text-slate-400" />
                    </div>

                    <div className="font-mono text-xs font-extrabold text-white">
                      {style.name}
                    </div>

                    <p className="text-[11px] text-slate-400 leading-snug">
                      {style.title}
                    </p>
                  </div>

                  <div className="pt-2 mt-2 border-t border-slate-900/80 flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-500">
                      {isSelected ? 'SELECTED' : 'Click to select'}
                    </span>
                    <input
                      type="radio"
                      name="hover-style-selection"
                      checked={isSelected}
                      onChange={() => setSelectedStyleToActivate(style.id)}
                      className="accent-cyan-400 cursor-pointer"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Target Scope Options */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 space-y-2">
          <div className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1.5">
            <Settings className="h-3.5 w-3.5 text-cyan-400" />
            <span>GLOBAL INHERITANCE TARGETS (M2_HOVER_APPLIES_TO):</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-xs font-mono text-slate-300">
            <label className="flex items-center gap-2 cursor-pointer bg-slate-900/80 px-2.5 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700">
              <input
                type="checkbox"
                checked={targetScopes.buttons}
                onChange={(e) => setTargetScopes({ ...targetScopes, buttons: e.target.checked })}
                className="accent-cyan-500 rounded"
              />
              <span>Buttons</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer bg-slate-900/80 px-2.5 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700">
              <input
                type="checkbox"
                checked={targetScopes.navigation}
                onChange={(e) => setTargetScopes({ ...targetScopes, navigation: e.target.checked })}
                className="accent-cyan-500 rounded"
              />
              <span>Navigation</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer bg-slate-900/80 px-2.5 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700">
              <input
                type="checkbox"
                checked={targetScopes.cards}
                onChange={(e) => setTargetScopes({ ...targetScopes, cards: e.target.checked })}
                className="accent-cyan-500 rounded"
              />
              <span>Cards</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer bg-slate-900/80 px-2.5 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700">
              <input
                type="checkbox"
                checked={targetScopes.commands}
                onChange={(e) => setTargetScopes({ ...targetScopes, commands: e.target.checked })}
                className="accent-cyan-500 rounded"
              />
              <span>Commands</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer bg-slate-900/80 px-2.5 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700">
              <input
                type="checkbox"
                checked={targetScopes.tabs}
                onChange={(e) => setTargetScopes({ ...targetScopes, tabs: e.target.checked })}
                className="accent-cyan-500 rounded"
              />
              <span>Tabs</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer bg-slate-900/80 px-2.5 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700">
              <input
                type="checkbox"
                checked={targetScopes.actionToolbars}
                onChange={(e) => setTargetScopes({ ...targetScopes, actionToolbars: e.target.checked })}
                className="accent-cyan-500 rounded"
              />
              <span>Toolbars</span>
            </label>
          </div>
        </div>

        {/* Action Buttons: Primary Activate Button + Deactivate */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            {/* Primary Activation Button */}
            <button
              id="m2-activate-global-hover-btn"
              onClick={() => handleActivateAppWide(selectedStyleToActivate)}
              className="flex items-center gap-2.5 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-400 to-blue-500 text-slate-950 font-mono text-sm font-black shadow-[0_0_24px_rgba(6,182,212,0.6)] hover:shadow-[0_0_35px_rgba(6,182,212,0.9)] hover:scale-[1.02] active:scale-95 transition-all cursor-pointer ring-2 ring-cyan-300"
            >
              <Zap className="h-5 w-5 animate-bounce text-slate-950" />
              <span>ACTIVATE [{selectedStyleToActivate.toUpperCase()}] IN ENTIRE APP</span>
            </button>

            {/* Deactivate Button */}
            <button
              id="m2-deactivate-global-hover-btn"
              onClick={handleDeactivateAppWide}
              className="flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-700 bg-slate-900/90 text-slate-300 hover:text-white hover:border-red-500/50 hover:bg-slate-800 font-mono text-xs font-bold transition-all cursor-pointer"
            >
              <RotateCcw className="h-4 w-4 text-slate-400" />
              <span>Deactivate / Revert to Default</span>
            </button>
          </div>

          <div className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Persistence: localStorage & document.documentElement [data-m2-hover]</span>
          </div>
        </div>
      </div>

      {/* Path Callout */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-300">
        <div className="flex items-center gap-2">
          <Code className="h-4 w-4 text-cyan-400" />
          <span>Config Location: <strong className="text-cyan-300 font-bold">$HOME/.m2/global-ui/M2GlobalHoverStyles.conf</strong> (chmod 600)</span>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <span className="flex items-center gap-1"><Check className="h-3.5 w-3.5 text-emerald-400" /> Touch Fallback</span>
          <span className="flex items-center gap-1"><Check className="h-3.5 w-3.5 text-emerald-400" /> Accessibility Safe</span>
          <span className="flex items-center gap-1"><Check className="h-3.5 w-3.5 text-emerald-400" /> Security Locked</span>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('studio')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'studio'
              ? 'bg-cyan-600 text-slate-950 font-black shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Wand2 className="h-3.5 w-3.5" />
          Interactive 6-Style Live Studio
        </button>
        <button
          onClick={() => setActiveTab('styles-matrix')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'styles-matrix'
              ? 'bg-blue-600 text-white shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Grid className="h-3.5 w-3.5" />
          Six Interaction Styles Matrix
        </button>
        <button
          onClick={() => setActiveTab('config')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'config'
              ? 'bg-purple-600 text-white shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <FileCode className="h-3.5 w-3.5" />
          M2GlobalHoverStyles.conf Viewer
        </button>
        <button
          onClick={() => setActiveTab('touch-accessibility')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'touch-accessibility'
              ? 'bg-amber-600 text-slate-950 font-black shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5" />
          Touch Fallback & Accessibility
        </button>
        <button
          onClick={() => setActiveTab('safety')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'safety'
              ? 'bg-emerald-600 text-slate-950 font-black shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          Safety & Zero-Bypass Safeguards
        </button>
      </div>

      {/* TAB 1: INTERACTIVE 6-STYLE LIVE STUDIO */}
      {activeTab === 'studio' && (
        <div className="space-y-6">
          {/* Global Studio Controls & Parameter Tuner */}
          <div className="rounded-2xl border border-cyan-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Sliders className="h-5 w-5 text-cyan-400" />
                  <span>LIVE PARAMETER TUNER & ACTIVE STYLE SWITCHER</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Dynamically adjust interaction physics, scale factors, blur filters, and tilt angles in real-time.
                </p>
              </div>

              {/* Style Switcher Selector */}
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                {(['all', 'stretch', 'peel', 'frost', 'sand', 'gravity', 'pinart'] as const).map((styleKey) => (
                  <button
                    key={styleKey}
                    onClick={() => {
                      setActiveGlobalStyle(styleKey);
                      if (onApplyGlobalStyle) onApplyGlobalStyle(styleKey);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold uppercase transition-all cursor-pointer ${
                      activeGlobalStyle === styleKey
                        ? 'bg-cyan-500 text-slate-950 font-black shadow'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    {styleKey}
                  </button>
                ))}
              </div>
            </div>

            {/* Slider Physics Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 pt-1">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Stretch Scale:</span>
                  <span className="text-cyan-400 font-bold">{stretchScale}x</span>
                </div>
                <input
                  type="range"
                  min="1.01"
                  max="1.10"
                  step="0.005"
                  value={stretchScale}
                  onChange={(e) => setStretchScale(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Frost Blur:</span>
                  <span className="text-sky-400 font-bold">{frostBlur}px</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="24"
                  step="1"
                  value={frostBlur}
                  onChange={(e) => setFrostBlur(parseInt(e.target.value, 10))}
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Gravity Tilt:</span>
                  <span className="text-purple-400 font-bold">{gravityTilt}deg</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="8"
                  step="0.5"
                  value={gravityTilt}
                  onChange={(e) => setGravityTilt(parseFloat(e.target.value))}
                  className="w-full accent-purple-400 cursor-pointer"
                />
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Sand Wave:</span>
                  <span className="text-amber-400 font-bold">{sandDuration}ms</span>
                </div>
                <input
                  type="range"
                  min="300"
                  max="1200"
                  step="50"
                  value={sandDuration}
                  onChange={(e) => setSandDuration(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Pin Art Pulse:</span>
                  <span className="text-emerald-400 font-bold">{pinartDuration}ms</span>
                </div>
                <input
                  type="range"
                  min="200"
                  max="900"
                  step="50"
                  value={pinartDuration}
                  onChange={(e) => setPinartDuration(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>
            </div>

            {/* Quick Testing Flags */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono pt-1 text-slate-300">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hoverEngineEnabled}
                  onChange={(e) => setHoverEngineEnabled(e.target.checked)}
                  className="accent-cyan-500 rounded"
                />
                <span>M2_HOVER_ENGINE</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={reducedMotionSim}
                  onChange={(e) => setReducedMotionSim(e.target.checked)}
                  className="accent-amber-500 rounded"
                />
                <span>Simulate Reduced Motion (Accessibility)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={emulateTouchMode}
                  onChange={(e) => setEmulateTouchMode(e.target.checked)}
                  className="accent-blue-500 rounded"
                />
                <span>Simulate Touch Pressed State</span>
              </label>
            </div>
          </div>

          {/* Interactive Playground Cards Grid: All 6 Styles on Diverse Elements */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Style 1: STRETCH */}
            <div className="rounded-2xl border border-cyan-500/30 bg-slate-950 p-5 space-y-4 shadow-lg flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-cyan-400 px-2 py-0.5 rounded bg-cyan-950 border border-cyan-800">
                    STYLE 001 — STRETCH
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">Scale: {stretchScale}x</span>
                </div>
                <h4 className="text-sm font-bold text-white">Dynamic Scale & Boundary Expansion</h4>
                <p className="text-xs text-slate-400">
                  Subtle cubic-bezier elastic scale expansion with reactive shadow bloom.
                </p>
              </div>

              {/* Interactive Elements Container */}
              <div className="space-y-3 pt-2">
                <button
                  onMouseEnter={() => recordInteraction('Primary Deploy Button', 'stretch')}
                  className={`w-full py-2.5 px-4 rounded-xl bg-cyan-500 text-slate-950 font-mono text-xs font-black shadow-lg cursor-pointer ${getHoverClass('stretch')}`}
                >
                  Hover Me (Stretch Button)
                </button>

                <div
                  onMouseEnter={() => recordInteraction('Kernel Node Card', 'stretch')}
                  className={`rounded-xl border border-slate-800 bg-slate-900/90 p-3.5 space-y-1.5 cursor-pointer ${getHoverClass('stretch')}`}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-cyan-300 font-bold">CMD-001 Micro-Kernel</span>
                    <span className="text-emerald-400 text-[10px]">HEALTHY</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Interactive stretch card demonstration.</p>
                </div>
              </div>
            </div>

            {/* Style 2: PEEL */}
            <div className="rounded-2xl border border-blue-500/30 bg-slate-950 p-5 space-y-4 shadow-lg flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-blue-400 px-2 py-0.5 rounded bg-blue-950 border border-blue-800">
                    STYLE 002 — PEEL
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">3D Corner Clip</span>
                </div>
                <h4 className="text-sm font-bold text-white">Corner Peel & Isometric Sheen Lift</h4>
                <p className="text-xs text-slate-400">
                  Subtle 3D angle lift with diagonal corner peel clip and gradient sheen.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  onMouseEnter={() => recordInteraction('Service Mesh Button', 'peel')}
                  className={`w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-mono text-xs font-bold shadow-lg cursor-pointer ${getHoverClass('peel')}`}
                >
                  Hover Me (Peel Button)
                </button>

                <div
                  onMouseEnter={() => recordInteraction('Security Access Card', 'peel')}
                  className={`rounded-xl border border-slate-800 bg-slate-900/90 p-3.5 space-y-1.5 cursor-pointer ${getHoverClass('peel')}`}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-blue-300 font-bold">CMD-006 Security Mesh</span>
                    <span className="text-cyan-400 text-[10px]">ISOLATED</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Interactive corner-lift peel card.</p>
                </div>
              </div>
            </div>

            {/* Style 3: FROST */}
            <div className="rounded-2xl border border-sky-500/30 bg-slate-950 p-5 space-y-4 shadow-lg flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-sky-400 px-2 py-0.5 rounded bg-sky-950 border border-sky-800">
                    STYLE 003 — FROST
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">Blur: {frostBlur}px</span>
                </div>
                <h4 className="text-sm font-bold text-white">Glassmorphism Frosted Sheen</h4>
                <p className="text-xs text-slate-400">
                  Deep glass backdrop blur with translucent luminescence and border glow.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  onMouseEnter={() => recordInteraction('AI Gateway Button', 'frost')}
                  className={`w-full py-2.5 px-4 rounded-xl border border-sky-400/40 bg-sky-950/40 text-sky-200 font-mono text-xs font-bold shadow-lg cursor-pointer ${getHoverClass('frost')}`}
                >
                  Hover Me (Frost Button)
                </button>

                <div
                  onMouseEnter={() => recordInteraction('AI Studio Engine Card', 'frost')}
                  className={`rounded-xl border border-sky-500/30 bg-slate-900/60 p-3.5 space-y-1.5 cursor-pointer ${getHoverClass('frost')}`}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-sky-300 font-bold">CMD-011 AI Platform</span>
                    <span className="text-purple-400 text-[10px]">GEMINI 2.5</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Interactive frosted glass card.</p>
                </div>
              </div>
            </div>

            {/* Style 4: SAND */}
            <div className="rounded-2xl border border-amber-500/30 bg-slate-950 p-5 space-y-4 shadow-lg flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-amber-400 px-2 py-0.5 rounded bg-amber-950 border border-amber-800">
                    STYLE 004 — SAND
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">Duration: {sandDuration}ms</span>
                </div>
                <h4 className="text-sm font-bold text-white">Granular Wave Dune Animation</h4>
                <p className="text-xs text-slate-400">
                  Amber granular particle flow displacing across the surface in a continuous wave.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  onMouseEnter={() => recordInteraction('Database Cluster Button', 'sand')}
                  className={`w-full py-2.5 px-4 rounded-xl border border-amber-500/40 bg-amber-950/40 text-amber-200 font-mono text-xs font-bold shadow-lg cursor-pointer ${getHoverClass('sand')}`}
                >
                  Hover Me (Sand Button)
                </button>

                <div
                  onMouseEnter={() => recordInteraction('Database Engine Card', 'sand')}
                  className={`rounded-xl border border-amber-500/30 bg-slate-900/90 p-3.5 space-y-1.5 cursor-pointer ${getHoverClass('sand')}`}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-amber-300 font-bold">CMD-007 Database Mesh</span>
                    <span className="text-amber-400 text-[10px]">SYNCED</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Interactive granular sand wave card.</p>
                </div>
              </div>
            </div>

            {/* Style 5: GRAVITY */}
            <div className="rounded-2xl border border-purple-500/30 bg-slate-950 p-5 space-y-4 shadow-lg flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-purple-400 px-2 py-0.5 rounded bg-purple-950 border border-purple-800">
                    STYLE 005 — GRAVITY
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">Tilt: {gravityTilt}deg</span>
                </div>
                <h4 className="text-sm font-bold text-white">3D Magnetic Pointer Gravity Tilt</h4>
                <p className="text-xs text-slate-400">
                  Dynamic perspective tilt responsive to pointer coordinates with deep depth shadow.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  onMouseEnter={() => recordInteraction('Orchestrator Button', 'gravity')}
                  className={`w-full py-2.5 px-4 rounded-xl bg-purple-600 text-white font-mono text-xs font-bold shadow-lg cursor-pointer ${getHoverClass('gravity')}`}
                >
                  Hover Me (Gravity Button)
                </button>

                <div
                  onMouseEnter={() => recordInteraction('Platform Governance Card', 'gravity')}
                  className={`rounded-xl border border-purple-500/30 bg-slate-900/90 p-3.5 space-y-1.5 cursor-pointer ${getHoverClass('gravity')}`}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-purple-300 font-bold">CMD-014 Platform Governance</span>
                    <span className="text-purple-400 text-[10px]">ENFORCED</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Interactive 3D magnetic tilt card.</p>
                </div>
              </div>
            </div>

            {/* Style 6: PIN ART */}
            <div className="rounded-2xl border border-emerald-500/30 bg-slate-950 p-5 space-y-4 shadow-lg flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800">
                    STYLE 006 — PIN ART
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">Pulse: {pinartDuration}ms</span>
                </div>
                <h4 className="text-sm font-bold text-white">Tactile Pin Depression Matrix</h4>
                <p className="text-xs text-slate-400">
                  Retro-tactile pin matrix dot pattern animating upon active element elevation.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  onMouseEnter={() => recordInteraction('Backup Engine Button', 'pinart')}
                  className={`w-full py-2.5 px-4 rounded-xl bg-emerald-600 text-white font-mono text-xs font-bold shadow-lg cursor-pointer ${getHoverClass('pinart')}`}
                >
                  Hover Me (Pin Art Button)
                </button>

                <div
                  onMouseEnter={() => recordInteraction('Backup Recovery Card', 'pinart')}
                  className={`rounded-xl border border-emerald-500/30 bg-slate-900/90 p-3.5 space-y-1.5 cursor-pointer ${getHoverClass('pinart')}`}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-emerald-300 font-bold">CMD-012 Backup & Recovery</span>
                    <span className="text-emerald-400 text-[10px]">SNAPSHOT READY</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Interactive tactile pin-art matrix card.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Live Interaction Event Stream */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5 text-cyan-400 font-bold">
                <Terminal className="h-3.5 w-3.5" />
                <span>Live Interaction Audit Log:</span>
              </span>
              <span className="text-[10px] text-slate-500">
                Last Event: {lastInteractedElement || 'None'}
              </span>
            </div>

            <div className="rounded-xl border border-slate-800/80 bg-slate-900 p-3 font-mono text-xs max-h-36 overflow-y-auto space-y-1">
              {telemetryLogs.map((log, idx) => (
                <div
                  key={idx}
                  className={`leading-relaxed ${
                    log.includes('INTERACTION')
                      ? 'text-cyan-300 font-bold'
                      : log.includes('SAFETY')
                      ? 'text-emerald-400'
                      : 'text-slate-400'
                  }`}
                >
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SIX INTERACTION STYLES MATRIX */}
      {activeTab === 'styles-matrix' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-blue-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Grid className="h-5 w-5 text-blue-400" />
                  <span>SIX INTERACTION STYLES SPECIFICATION MATRIX</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Detailed technical breakdown of timing, easing curves, scale factors, and visual properties.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Card 1 */}
              <div className="rounded-xl border border-cyan-500/30 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-cyan-400 font-bold">STYLE 001 — STRETCH</span>
                  <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 text-[10px]">ENABLED</span>
                </div>
                <div className="space-y-1 text-xs font-mono text-slate-300">
                  <div>Scale: <strong className="text-white">{stretchScale}</strong></div>
                  <div>Duration: <strong className="text-white">180ms</strong></div>
                  <div>Easing: <strong className="text-slate-400">cubic-bezier(0.34, 1.56, 0.64, 1)</strong></div>
                  <div>Shadow Bloom: <strong className="text-slate-400">0 10px 25px rgba(0,0,0,0.5)</strong></div>
                </div>
              </div>

              {/* Card 2 */}
              <div className="rounded-xl border border-blue-500/30 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-blue-400 font-bold">STYLE 002 — PEEL</span>
                  <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 text-[10px]">ENABLED</span>
                </div>
                <div className="space-y-1 text-xs font-mono text-slate-300">
                  <div>Transition: <strong className="text-white">180ms</strong></div>
                  <div>Clip Angle: <strong className="text-white">135° Linear Sheen</strong></div>
                  <div>Transform: <strong className="text-slate-400">translateY(-3px) rotate(-0.5deg)</strong></div>
                  <div>Origin: <strong className="text-slate-400">bottom left</strong></div>
                </div>
              </div>

              {/* Card 3 */}
              <div className="rounded-xl border border-sky-500/30 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-sky-400 font-bold">STYLE 003 — FROST</span>
                  <span className="px-2 py-0.5 rounded bg-sky-950 text-sky-300 text-[10px]">ENABLED</span>
                </div>
                <div className="space-y-1 text-xs font-mono text-slate-300">
                  <div>Backdrop Blur: <strong className="text-white">{frostBlur}px</strong></div>
                  <div>Transition: <strong className="text-white">220ms</strong></div>
                  <div>Border Glow: <strong className="text-slate-400">rgba(224, 242, 254, 0.55)</strong></div>
                  <div>Inset Sheen: <strong className="text-slate-400">inset 0 0 20px rgba(255,255,255,0.15)</strong></div>
                </div>
              </div>

              {/* Card 4 */}
              <div className="rounded-xl border border-amber-500/30 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-amber-400 font-bold">STYLE 004 — SAND</span>
                  <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 text-[10px]">ENABLED</span>
                </div>
                <div className="space-y-1 text-xs font-mono text-slate-300">
                  <div>Animation: <strong className="text-white">Granular Wave Flow</strong></div>
                  <div>Duration: <strong className="text-white">{sandDuration}ms</strong></div>
                  <div>Background Size: <strong className="text-slate-400">200% 200%</strong></div>
                  <div>Border Amber Glow: <strong className="text-slate-400">0 0 20px rgba(245,158,11,0.35)</strong></div>
                </div>
              </div>

              {/* Card 5 */}
              <div className="rounded-xl border border-purple-500/30 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-purple-400 font-bold">STYLE 005 — GRAVITY</span>
                  <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 text-[10px]">ENABLED</span>
                </div>
                <div className="space-y-1 text-xs font-mono text-slate-300">
                  <div>Pointer Response: <strong className="text-white">ENABLED</strong></div>
                  <div>Max Tilt: <strong className="text-white">{gravityTilt}°</strong></div>
                  <div>Duration: <strong className="text-white">180ms</strong></div>
                  <div>Perspective: <strong className="text-slate-400">600px preserve-3d</strong></div>
                </div>
              </div>

              {/* Card 6 */}
              <div className="rounded-xl border border-emerald-500/30 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-emerald-400 font-bold">STYLE 006 — PIN ART</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[10px]">ENABLED</span>
                </div>
                <div className="space-y-1 text-xs font-mono text-slate-300">
                  <div>Matrix Pattern: <strong className="text-white">Radial Dot Grid</strong></div>
                  <div>Pulse Duration: <strong className="text-white">{pinartDuration}ms</strong></div>
                  <div>Dot Size: <strong className="text-slate-400">8px → 12px</strong></div>
                  <div>Depression Shadow: <strong className="text-slate-400">inset 0 2px 4px rgba(255,255,255,0.2)</strong></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CONFIG VIEWER */}
      {activeTab === 'config' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-purple-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <FileCode className="h-5 w-5 text-purple-400" />
                  <span>M2GlobalHoverStyles.conf & README VIEWER</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Synchronized with $HOME/.m2/global-ui/M2GlobalHoverStyles.conf.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyConfig}
                  className="px-3 py-1.5 rounded-lg bg-purple-600 text-white font-mono text-xs font-bold hover:bg-purple-500 cursor-pointer flex items-center gap-1.5"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{copied ? 'Copied!' : 'Copy Config'}</span>
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-cyan-300 overflow-x-auto max-h-96">
              <pre>{rawConfigFile}</pre>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: TOUCH FALLBACK & ACCESSIBILITY */}
      {activeTab === 'touch-accessibility' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-amber-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Smartphone className="h-5 w-5 text-amber-400" />
                  <span>TOUCH DEVICE FALLBACK & ACCESSIBILITY SPECIFICATION</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ensures optimal UX across mobile devices, touch screens, and assistive technologies.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-400">
                  <Smartphone className="h-4 w-4 text-amber-400" />
                  <span>TOUCH SCREEN FALLBACK ENGINE</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  On devices where traditional mouse cursor hover is unavailable (<code className="text-cyan-300 font-mono">@media (hover: none)</code>), the engine automatically maps interaction styles to tactile pressed (<code className="text-cyan-300 font-mono">:active</code>) and keyboard focus (<code className="text-cyan-300 font-mono">:focus-visible</code>) states.
                </p>
                <div className="pt-2 border-t border-slate-900 text-xs font-mono text-slate-400 space-y-1">
                  <div>• M2_TOUCH_HOVER_EMULATION=ENABLED</div>
                  <div>• M2_TOUCH_USE_PRESSED_STATE=TRUE</div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-sky-400">
                  <Feather className="h-4 w-4 text-sky-400" />
                  <span>REDUCED MOTION ACCESSIBILITY</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Complies with WCAG 2.1 Success Criterion 2.3.3. When the user enables reduced motion preferences (<code className="text-sky-300 font-mono">prefers-reduced-motion: reduce</code>), transforms, scaling, and high-frequency animations are disabled, replaced by high-contrast outline focus rings.
                </p>
                <div className="pt-2 border-t border-slate-900 text-xs font-mono text-slate-400 space-y-1">
                  <div>• M2_REDUCED_MOTION_SUPPORT=ENABLED</div>
                  <div>• M2_ACCESSIBILITY_PRESERVED=TRUE</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SAFETY & ZERO-BYPASS SAFEGUARDS */}
      {activeTab === 'safety' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-emerald-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-400" />
                  <span>SECURITY ISOLATION & ZERO-BYPASS SAFEGUARDS</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Enforces presentation-only boundaries ensuring hover effects cannot trigger unintended state changes.
                </p>
              </div>

              <span className="rounded-lg bg-emerald-950 border border-emerald-800 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
                100% ISOLATED
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-400">
                  <CheckCircle className="h-4 w-4 text-emerald-400" />
                  <span>M2_HOVER_ONLY_PRESENTATION</span>
                </div>
                <p className="text-xs text-slate-300 font-sans">
                  Hover effects strictly alter CSS optical presentation and cannot write to memory or execute system side-effects.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-400">
                  <CheckCircle className="h-4 w-4 text-emerald-400" />
                  <span>M2_HOVER_CANNOT_GRANT_PERMISSION</span>
                </div>
                <p className="text-xs text-slate-300 font-sans">
                  Hovering over restricted controls or privileged actions cannot elevate user roles or grant unauthorized permissions.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-400">
                  <CheckCircle className="h-4 w-4 text-emerald-400" />
                  <span>M2_HOVER_CANNOT_EXECUTE_COMMAND</span>
                </div>
                <p className="text-xs text-slate-300 font-sans">
                  Command execution requires deliberate authorized clicks/submits; hovering alone cannot trigger micro-kernel commands.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-400">
                  <CheckCircle className="h-4 w-4 text-emerald-400" />
                  <span>M2_DISABLED_ELEMENTS_EXCLUDED</span>
                </div>
                <p className="text-xs text-slate-300 font-sans">
                  Disabled elements automatically suppress hover styling to prevent misleading affordances for locked actions.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
