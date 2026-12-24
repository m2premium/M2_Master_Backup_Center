// src/components/alpha/M2AlphaErrorBoundary.tsx
// Authoritative Application-Level Error Boundary for M2 Alpha
// Enforces Crash Protection Rule: "If Alpha fails, isolate Alpha, recover Alpha, keep M2 AI Master running."

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Sparkles, AlertTriangle, RefreshCw, ShieldCheck } from 'lucide-react';
import { m2CrashedCentreService } from '../../services/m2CrashedCentreService';
import { m2AlphaService } from '../../services/m2AlphaService';

interface Props {
  children: ReactNode;
  onNavigateToTab?: (tab: string) => void;
}

interface State {
  hasError: boolean;
  errorMessage: string;
  errorInfo: string;
}

export class M2AlphaErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      errorInfo: '',
    };
  }

  static getDerivedStateFromError(error: Error | any): State {
    let msg = 'Unknown voice assistant error';
    if (typeof error === 'string') {
      msg = error;
    } else if (error && typeof error.message === 'string') {
      msg = error.message;
    } else if (error && typeof error === 'object') {
      try {
        msg = JSON.stringify(error);
      } catch {
        msg = String(error);
      }
    }
    return {
      hasError: true,
      errorMessage: msg,
      errorInfo: error?.stack ? String(error.stack) : '',
    };
  }

  componentDidCatch(error: Error | any, errorInfo: ErrorInfo): void {
    console.error('[M2AlphaErrorBoundary] Isolated Alpha failure caught:', error, errorInfo);

    const safeMessage =
      typeof error?.message === 'string'
        ? error.message
        : typeof error === 'string'
        ? error
        : 'M2 Alpha component isolation triggered';

    // Report to authoritative M2 Crashed Centre Sentinel
    m2CrashedCentreService.recordCrash({
      componentId: 'MOD-M2-ALPHA',
      componentName: 'M2 Alpha Voice Assistant',
      componentType: 'MODULE',
      parentModule: 'M2 Alpha',
      section: 'Voice & Interaction Engine',
      severity: 'MEDIUM',
      errorMessage: safeMessage,
      sanitizedStackTrace: (error?.stack || errorInfo?.componentStack || '') as string,
      failureCategory: 'RENDER_EXCEPTION',
      relatedDependencies: ['SpeechSynthesis API', 'SpeechRecognition API', 'M2 Alpha Service'],
    });
  }

  private handleRecover = () => {
    m2AlphaService.selfHealResetAlpha();
    this.setState({
      hasError: false,
      errorMessage: '',
      errorInfo: '',
    });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full min-h-[400px] flex items-center justify-center p-6 bg-slate-950/80 text-slate-100">
          <div className="max-w-lg w-full p-6 bg-slate-900 border border-cyan-500/30 rounded-2xl shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center shadow-lg">
                <Sparkles className="w-5 h-5 text-white animate-pulse" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <span>M2 Alpha Subsystem Isolation</span>
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    ISOLATED / SAFE
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  M2 AI Master is protected and running smoothly.
                </p>
              </div>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
              <div className="flex items-center gap-2 text-rose-400 text-xs font-semibold">
                <AlertTriangle className="w-4 h-4" />
                <span>Isolated Error Details</span>
              </div>
              <p className="text-xs font-mono text-slate-300 break-words">
                {this.state.errorMessage}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-1.5 text-xs text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                <span>Self-Healing Ready</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={this.handleRecover}
                  className="px-3.5 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow flex items-center gap-1.5 transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Recover Alpha</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
