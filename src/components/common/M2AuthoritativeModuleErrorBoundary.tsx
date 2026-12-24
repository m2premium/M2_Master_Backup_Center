// src/components/common/M2AuthoritativeModuleErrorBoundary.tsx
// Authoritative M2 Module Error Boundary & Blank-Screen Protection Guard
// Implements M2 Global Crash Protection, Module Isolation, Blank Screen Protection & Controlled Recovery UI

import React, { Component, ErrorInfo, ReactNode } from 'react';
import {
  ShieldAlert,
  RefreshCw,
  LayoutDashboard,
  LogOut,
  AlertTriangle,
  LifeBuoy,
  CheckCircle2,
  Lock,
  ArrowRight,
  Settings2,
} from 'lucide-react';
import { m2CrashedCentreService, sanitizeCrashText } from '../../services/m2CrashedCentreService';
import { m2AuthoritativeModuleRegistryService } from '../../services/m2AuthoritativeModuleRegistryService';
import { m2CrashIsolationLayer } from '../../services/m2CrashIsolationLayer';
import { m2ModuleAdvancedSystemService } from '../../services/m2ModuleAdvancedSystemService';
import { M2RecoveryStatus } from '../../types/m2CrashedCentreTypes';

interface Props {
  children: ReactNode;
  moduleId?: string;
  moduleName?: string;
  activeTab?: string;
  fallbackRoute?: string;
  onNavigateHome?: () => void;
  onNavigateToDashboard?: () => void;
  onNavigateToCrashedCentre?: () => void;
  onControlledRestart?: () => void;
  isGlobalShell?: boolean;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  problemId: string | null;
  isQuarantined: boolean;
  recoveryStatus: M2RecoveryStatus;
  retryCount: number;
  lastFailureAt: string;
}

export class M2AuthoritativeModuleErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    problemId: null,
    isQuarantined: false,
    recoveryStatus: 'DETECTED',
    retryCount: 0,
    lastFailureAt: '',
  };

  constructor(props: Props) {
    super(props);
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
      recoveryStatus: 'ISOLATING',
      lastFailureAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
    };
  }

  componentDidUpdate(prevProps: Props) {
    if (
      this.state.hasError &&
      (prevProps.activeTab !== this.props.activeTab || prevProps.moduleId !== this.props.moduleId)
    ) {
      this.setState({
        hasError: false,
        error: null,
        errorInfo: null,
        problemId: null,
        isQuarantined: false,
        recoveryStatus: 'DETECTED',
        retryCount: 0,
      });
    }
  }

  private getEffectiveModuleId(): string {
    const raw = this.props.moduleId || this.props.activeTab;
    if (!raw || raw === '[]' || raw === '/' || raw.trim() === '') return 'GLOBAL_SHELL';
    return raw.trim();
  }

  private getEffectiveModuleName(): string {
    if (this.props.moduleName && this.props.moduleName !== '[]' && this.props.moduleName.trim() !== '') {
      return this.props.moduleName.trim();
    }
    const tabOrId = this.props.activeTab || this.props.moduleId;
    if (tabOrId && tabOrId !== '[]' && tabOrId !== '/' && tabOrId.trim() !== '') {
      const regMod = m2AuthoritativeModuleRegistryService.resolveModule(tabOrId);
      if (regMod && regMod.name) return regMod.name;
      return `Module [${tabOrId.trim()}]`;
    }
    return 'M2 Application Shell';
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const moduleId = this.getEffectiveModuleId();
    const moduleName = this.getEffectiveModuleName();
    const { fallbackRoute, activeTab } = this.props;

    console.error(`[M2AuthoritativeModuleErrorBoundary] Exception caught in [${moduleId}]:`, error, errorInfo);

    // Isolate whether this is a shared shell failure or an isolated module failure
    const isSharedShell = this.props.isGlobalShell || moduleId === 'GLOBAL_SHELL' || !this.props.moduleId;

    // Check if component is already legitimately in quarantine
    const isQuarantined = !isSharedShell && m2CrashedCentreService.isQuarantined(moduleId);

    const route = fallbackRoute || (activeTab && activeTab !== '[]' && activeTab !== '/' ? `/${activeTab.toLowerCase()}` : (typeof window !== 'undefined' && window.location.pathname !== '/' ? window.location.pathname : `/${moduleId.toLowerCase()}`));

    // Ingest into Crashed Centre
    const res = m2CrashedCentreService.recordCrash({
      componentId: isSharedShell ? 'GLOBAL_SHELL' : moduleId,
      componentName: moduleName,
      componentType: isSharedShell ? 'SECTION' : 'MODULE',
      parentModule: moduleName,
      section: 'React Render Lifecycle',
      subsection: 'Component Tree Execution',
      functionName: 'render()',
      route,
      severity: isQuarantined ? 'CRITICAL' : 'HIGH',
      errorMessage: sanitizeCrashText(error?.message || 'React Uncaught Component Render Error'),
      sanitizedStackTrace: sanitizeCrashText(errorInfo?.componentStack || error?.stack || ''),
      failureCategory: 'RENDER_EXCEPTION',
      relatedDependencies: ['React Virtual DOM', 'M2 Module Router', 'Platform Shell'],
    });

    // Broadcast on M2_ERROR_BUS (Centralized Failure Isolation)
    m2CrashIsolationLayer.publishErrorBusEvent({
      sourceType: 'MODULE',
      sourceId: moduleId,
      sourceName: moduleName,
      category: 'RENDER_EXCEPTION',
      errorCode: 'REACT_RENDER_ERROR',
      message: sanitizeCrashText(error?.message || 'Component render exception caught safely'),
      isFatalToCore: false,
      quarantined: isQuarantined,
      recoveryActionTaken: 'Component isolated. Recovery UI mounted; sibling modules and M2 Core unaffected.',
    });

    this.setState({
      error,
      errorInfo,
      problemId: res.problemId,
      isQuarantined: !isSharedShell && (res.quarantined || isQuarantined),
      recoveryStatus: !isSharedShell && res.quarantined ? 'QUARANTINED' : 'RECOVERING',
      lastFailureAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
    });
  }

  // Action 1: [ RETRY ]
  handleRetry = () => {
    const moduleId = this.getEffectiveModuleId();
    const onDashboard = this.props.onNavigateToDashboard || this.props.onNavigateHome;

    const retryResult = m2CrashedCentreService.retryModuleRecovery(moduleId);

    if (retryResult.quarantined) {
      this.setState({
        isQuarantined: true,
        recoveryStatus: 'QUARANTINED',
      });
      // Automatic return to safe Dashboard after repeated retry failure
      m2CrashedCentreService.performNavigationReset(`Module ${moduleId} retry exhausted -> Quarantined`);
      if (onDashboard) {
        onDashboard();
      }
      return;
    }

    // Safe retry attempt
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: this.state.retryCount + 1,
      recoveryStatus: 'RECOVERING',
    });
  };

  // Action 2: [ DASHBOARD ]
  handleDashboardFallback = () => {
    const moduleId = this.getEffectiveModuleId();
    const onDashboard = this.props.onNavigateToDashboard || this.props.onNavigateHome;
    // Mandatory Navigation State Reset
    m2CrashedCentreService.performNavigationReset(`User selected Dashboard fallback from crashed ${moduleId}`);
    if (onDashboard) {
      onDashboard();
    } else if (typeof window !== 'undefined') {
      window.location.hash = '#dashboard';
    }
  };

  // Action 3: [ SIGN IN AGAIN ]
  handleSignInAgain = () => {
    const moduleId = this.getEffectiveModuleId();
    const { onControlledRestart } = this.props;
    m2CrashedCentreService.performControlledRestart(
      `User initiated Sign In Again from M2 Recovery screen (${moduleId})`,
      moduleId
    );
    if (onControlledRestart) {
      onControlledRestart();
    }
  };

  render() {
    if (this.state.hasError) {
      const moduleId = this.getEffectiveModuleId();
      const moduleName = this.getEffectiveModuleName();
      const { fallbackRoute, activeTab, onNavigateToCrashedCentre } = this.props;
      const { error, problemId, isQuarantined, recoveryStatus, lastFailureAt, retryCount } = this.state;

      const routeDisplay = fallbackRoute || (activeTab && activeTab !== '/' && activeTab !== '[]' ? `/${activeTab.toLowerCase()}` : (moduleId !== 'GLOBAL_SHELL' ? `/${moduleId.toLowerCase()}` : (typeof window !== 'undefined' && window.location.pathname !== '/' ? window.location.pathname : '/dashboard')));

      return (
        <div
          id={`M2_RECOVERY_${moduleId}`}
          className="min-h-[520px] w-full flex items-center justify-center p-4 sm:p-6 bg-slate-950 text-slate-100 font-sans"
          role="alert"
          aria-live="assertive"
        >
          <div className="max-w-2xl w-full bg-slate-900/95 border border-rose-500/50 rounded-2xl shadow-2xl p-6 sm:p-8 relative overflow-hidden backdrop-blur-md">
            {/* Ambient Red/Orange Warning Glow */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-60 h-60 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

            {/* Banner: M2 RECOVERY */}
            <div className="flex items-start gap-4 mb-6 relative z-10">
              <div className="w-14 h-14 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center shrink-0 text-rose-400 shadow-inner">
                {isQuarantined ? <Lock className="w-7 h-7 text-amber-400" /> : <ShieldAlert className="w-7 h-7 text-rose-400" />}
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="text-xs font-mono px-2.5 py-1 rounded bg-rose-500/20 text-rose-300 font-bold border border-rose-500/40 uppercase tracking-wider">
                    M2 RECOVERY
                  </span>
                  <span className={`text-xs font-mono px-2.5 py-1 rounded font-semibold border ${
                    isQuarantined
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                  }`}>
                    STATUS: {isQuarantined ? 'QUARANTINED' : 'RECOVERY IN PROGRESS'}
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight">
                  Module temporarily unavailable
                </h2>
                <div className="text-sm text-slate-300 font-medium mt-1 flex items-center gap-2">
                  <span className="text-slate-400">Module:</span>
                  <span className="text-amber-400 font-semibold">{moduleName}</span>
                </div>
                <p className="text-xs text-emerald-400/90 mt-1 font-mono">
                  ✓ Isolated runtime boundary engaged — M2 Core & sibling modules remain 100% operational.
                </p>
              </div>
            </div>

            {/* Section 18: FAILED MODULE INFORMATION (SANITIZED, NO CREDENTIALS) */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 mb-5 text-xs font-mono space-y-2 relative z-10">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300 border-b border-slate-800 pb-3">
                <div>
                  <span className="text-slate-500">Module: </span>
                  <span className="text-slate-200 font-semibold">{moduleName}</span>
                </div>
                <div>
                  <span className="text-slate-500">Route: </span>
                  <span className="text-cyan-400">{routeDisplay}</span>
                </div>
                <div>
                  <span className="text-slate-500">Status: </span>
                  <span className="text-amber-300">{recoveryStatus}</span>
                </div>
                <div>
                  <span className="text-slate-500">Recovery Attempt: </span>
                  <span className="text-slate-300">{retryCount} / 3</span>
                </div>
              </div>

              {/* User-friendly summary (zero stack traces or raw debug leaks) */}
              <div className="pt-2 text-slate-400">
                <div className="text-slate-300 font-medium mb-1">
                  The requested interface experienced a temporary interruption. Data integrity remains fully protected.
                </div>
                <div className="text-slate-500 text-[11px]">
                  Technical diagnostics, kernel events, and crash analytics are stored securely in Advanced System Settings.
                </div>
              </div>
            </div>

            {/* Safeguard Notice */}
            <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3.5 mb-6 text-xs text-slate-300 flex items-start gap-3 relative z-10">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-200">Global Crash & Self-Healing Guard: </span>
                <span className="text-slate-400">
                  Platform core and Dashboard remain protected. To prevent crash loops, M2 does not auto-return to the crashed module after recovery.
                </span>
              </div>
            </div>

            {/* Section 18: MANDATORY ACTIONS: [ RETRY ] [ OPEN CRASHED CENTRE ] [ CONTINUE WORKING ] */}
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-800 flex-wrap relative z-10">
              <div className="flex items-center gap-2.5 flex-wrap">
                {/* [ RETRY ] Button */}
                <button
                  id={`btn_retry_${moduleId}`}
                  type="button"
                  onClick={this.handleRetry}
                  disabled={isQuarantined || retryCount >= 3}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl shadow-lg transition-all active:scale-95 cursor-pointer"
                  title={retryCount >= 3 ? 'Max retry count reached (controlled backoff)' : 'Retry module execution'}
                >
                  <RefreshCw className="w-4 h-4" />
                  RETRY {retryCount > 0 ? `(${retryCount}/3)` : ''}
                </button>

                {/* [ OPEN CRASHED CENTRE ] Button */}
                <button
                  id={`btn_crashed_centre_${moduleId}`}
                  type="button"
                  onClick={() => {
                    if (onNavigateToCrashedCentre) {
                      onNavigateToCrashedCentre();
                    } else if (typeof window !== 'undefined') {
                      window.dispatchEvent(new CustomEvent('m2:navigate', { detail: 'crashed-centre' }));
                    }
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-750 text-rose-300 text-xs font-bold rounded-xl border border-slate-700 hover:border-rose-500/40 transition-colors shadow-md cursor-pointer active:scale-95"
                  title="Open M2 Crashed Centre to inspect telemetry and diagnostics"
                >
                  <LifeBuoy className="w-4 h-4 text-rose-400" />
                  OPEN CRASHED CENTRE
                </button>

                {/* [ ADVANCED & SYSTEM ] Button */}
                <button
                  id={`btn_advanced_system_${moduleId}`}
                  type="button"
                  onClick={() => m2ModuleAdvancedSystemService.open(moduleId)}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-750 text-cyan-300 text-xs font-bold rounded-xl border border-slate-700 hover:border-cyan-500/40 transition-colors shadow-md cursor-pointer active:scale-95"
                  title="Inspect module registry, permissions, dependencies and configuration"
                >
                  <Settings2 className="w-4 h-4 text-cyan-400" />
                  ADVANCED & SYSTEM
                </button>

                {/* [ CONTINUE WORKING ] Button */}
                <button
                  id={`btn_dashboard_${moduleId}`}
                  type="button"
                  onClick={this.handleDashboardFallback}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg transition-all active:scale-95 cursor-pointer"
                  title="Return to Dashboard and continue using other healthy modules"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  CONTINUE WORKING
                </button>
              </div>

              {/* Controlled Safe Sign In Reset (Fallback) */}
              <button
                id={`btn_signin_again_${moduleId}`}
                type="button"
                onClick={this.handleSignInAgain}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                title="Restart authentication session safely"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign in again</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
