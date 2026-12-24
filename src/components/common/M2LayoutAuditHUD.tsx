// src/components/common/M2LayoutAuditHUD.tsx
// =========================================================================
// M2 SINGLE CMD — GLOBAL APP SPACE OPTIMIZATION & DYNAMIC LAYOUT SYSTEM
// AUTOMATIC LAYOUT AUDIT HUD COMPONENT (Specification 20)
//
// Development-time HUD and audit inspector:
// - Live summary badge of layout health
// - Safe-by-Design One-Click "REMOVE SPACE" for confirmed useless layout waste
// - Automated pre-removal rollback snapshot & instantaneous undo
// - Strict protection of Global Header, Nav, Cards, Player, Alpha, Controls
// - Regression verification & auto-reaudit
// =========================================================================

import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Trash2,
  Undo2,
  Sparkles,
  Eye,
  Info,
  X,
} from 'lucide-react';
import {
  m2LayoutAuditService,
  LayoutAuditSummary,
  LayoutViolation,
} from '../../services/m2LayoutAuditService';
import { m2VisibilityEngine } from '../../services/m2VisibilityEngine';

interface Props {
  className?: string;
  activeTab?: string;
}

const INITIAL_SUMMARY: LayoutAuditSummary = {
  totalViolations: 0,
  warningsCount: 0,
  errorsCount: 0,
  inspectedNodesCount: 0,
  lastRunTimestamp: '',
  violationsByType: {
    EXCESSIVE_VERTICAL_GAP: 0,
    EXCESSIVE_HORIZONTAL_GAP: 0,
    UNUSED_MIN_HEIGHT: 0,
    FIXED_VIEWPORT_HEIGHT: 0,
    HIDDEN_ELEMENT_SPACE: 0,
    COLLAPSED_GHOST_SPACE: 0,
    DUPLICATE_HEADER_OFFSET: 0,
    DUPLICATE_SAFE_AREA: 0,
    OVERSIZED_CONTAINER: 0,
    EMPTY_FLEX_SPACE: 0,
    EMPTY_GRID_TRACK: 0,
    UNNECESSARY_BOTTOM_PADDING: 0,
  },
  violations: [],
  isClean: true,
  totalRecoverablePixels: 0,
  totalRemovedCount: 0,
  totalRecoveredPixels: 0,
};

export const M2LayoutAuditHUD: React.FC<Props> = ({ className = '', activeTab = 'dashboard' }) => {
  const [summary, setSummary] = useState<LayoutAuditSummary>(INITIAL_SUMMARY);
  const [isOpen, setIsOpen] = useState(false);
  const [filterType, setFilterType] = useState<string>('ALL');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [canShowDiagnostics, setCanShowDiagnostics] = useState<boolean>(() =>
    m2VisibilityEngine.shouldShowDiagnosticOverlays()
  );

  useEffect(() => {
    const unsub = m2VisibilityEngine.subscribe(() => {
      setCanShowDiagnostics(m2VisibilityEngine.shouldShowDiagnosticOverlays());
    });
    return unsub;
  }, []);

  useEffect(() => {
    // Only run intensive DOM tree audit when HUD panel is opened by user
    if (!isOpen) return;

    const timer = setTimeout(() => {
      setSummary(m2LayoutAuditService.runLayoutAudit('main', false));
    }, 250);

    const unsub = m2LayoutAuditService.subscribe((s) => {
      setSummary(s);
    });

    return () => {
      clearTimeout(timer);
      unsub();
    };
  }, [isOpen, activeTab]);

  const handleRefresh = () => {
    const fresh = m2LayoutAuditService.runLayoutAudit('main', false);
    setSummary(fresh);
    setActionFeedback('Layout audit re-run complete.');
    setTimeout(() => setActionFeedback(null), 2500);
  };

  const handleRemoveSpace = (violationId: string) => {
    setProcessingId(violationId);
    setActionFeedback(null);

    setTimeout(() => {
      const result = m2LayoutAuditService.executeSafeRemoval(violationId);
      setProcessingId(null);

      if (result.success) {
        setActionFeedback(
          `Space safely removed! Recovered ${result.recoveredSpace?.spaceDescription || 'layout space'}. Automatic rollback snapshot saved.`
        );
      } else {
        setActionFeedback(`Removal blocked: ${result.error || 'Verification failed.'}`);
      }

      setTimeout(() => setActionFeedback(null), 4000);
    }, 150);
  };

  const handleRollback = (violationId: string) => {
    setProcessingId(violationId);
    setTimeout(() => {
      const res = m2LayoutAuditService.executeRollback(violationId);
      setProcessingId(null);
      if (res.success) {
        setActionFeedback('Space restored from snapshot! Layout audit updated.');
      } else {
        setActionFeedback(`Rollback failed: ${res.error || 'Snapshot not found'}`);
      }
      setTimeout(() => setActionFeedback(null), 3000);
    }, 150);
  };

  const handleSimulateGhost = () => {
    m2LayoutAuditService.injectTestGhostElement();
    setActionFeedback('Injected temporary test layout ghost space (Spec 20 test mode).');
    setTimeout(() => setActionFeedback(null), 3000);
  };

  const filteredViolations = summary.violations.filter((v) =>
    filterType === 'ALL' ? true : v.type === filterType
  );

  if (!canShowDiagnostics && !isOpen) {
    return null;
  }

  return (
    <>
      {/* Floating Audit Trigger Pill in bottom-right corner (compact, non-intrusive) */}
      <div
        className={`fixed bottom-14 right-4 z-40 transition-all ${className}`}
        id="m2-layout-audit-pill"
      >
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold shadow-lg border backdrop-blur-md transition-all active:scale-95 cursor-pointer ${
            summary.errorsCount > 0
              ? 'bg-rose-950/80 border-rose-500/60 text-rose-300 hover:bg-rose-900/80'
              : summary.warningsCount > 0
              ? 'bg-amber-950/80 border-amber-500/60 text-amber-300 hover:bg-amber-900/80'
              : 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300 hover:bg-emerald-900/80'
          }`}
          title="M2 Global Dynamic Layout Space Auditor & Safe Optimizer (Spec 20)"
        >
          {summary.errorsCount > 0 || summary.warningsCount > 0 ? (
            <AlertTriangle className="w-3 h-3 text-amber-400" />
          ) : (
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          )}
          <span>Space Audit</span>
          <span className="px-1.5 py-0.2 rounded-full bg-slate-900/80 text-[10px]">
            {summary.totalViolations === 0 ? 'CLEAN' : summary.totalViolations}
          </span>
          {summary.totalRemovedCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-cyan-900/80 text-cyan-300 text-[10px] font-bold">
              {summary.totalRemovedCount} RECOVERED
            </span>
          )}
        </button>
      </div>

      {/* Expanded Modal / Inspector Panel */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 sm:p-6 animate-fadeIn"
          role="dialog"
          aria-label="M2 Layout Space Audit Inspector & Optimizer"
        >
          <div className="bg-slate-950 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden font-sans">
            {/* Header */}
            <div className="p-3.5 sm:p-4 border-b border-slate-800/90 flex items-center justify-between gap-3 bg-slate-900/80">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                    M2 Dynamic Layout & Space Optimizer Audit
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-800 text-cyan-300">
                      SAFE-BY-DESIGN
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Scanned {summary.inspectedNodesCount} DOM nodes across [{activeTab}] •{' '}
                    {summary.totalRecoverablePixels > 0
                      ? `${summary.totalRecoverablePixels.toLocaleString()} px² recoverable waste detected`
                      : 'Zero unnecessary layout space detected'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSimulateGhost}
                  className="px-2 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-[11px] font-mono border border-slate-700 transition-colors flex items-center gap-1"
                  title="Simulate harmless test ghost space for verification"
                >
                  <Sparkles className="w-3 h-3 text-cyan-400" />
                  <span className="hidden sm:inline">Simulate Test Space</span>
                </button>
                <button
                  type="button"
                  onClick={handleRefresh}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition-colors cursor-pointer"
                  title="Re-run Layout Audit"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 transition-colors cursor-pointer"
                  title="Close Audit Inspector"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Notification / Feedback Banner */}
            {actionFeedback && (
              <div className="px-4 py-2 bg-cyan-950/90 border-b border-cyan-700/60 text-cyan-200 text-xs font-mono flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-cyan-400" />
                  {actionFeedback}
                </span>
                <button
                  type="button"
                  onClick={() => setActionFeedback(null)}
                  className="text-cyan-400 hover:text-white"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Metrics Ribbon */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-slate-900/40 border-b border-slate-800/60 text-center font-mono text-xs">
              <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                <div className="text-slate-400 text-[10px]">TOTAL VIOLATIONS</div>
                <div
                  className={`text-base font-black ${
                    summary.totalViolations === 0 ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {summary.totalViolations}
                </div>
              </div>
              <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                <div className="text-slate-400 text-[10px]">RECOVERABLE WASTE</div>
                <div className="text-base font-black text-rose-300">
                  {summary.totalRecoverablePixels > 0
                    ? `${summary.totalRecoverablePixels.toLocaleString()} px²`
                    : '0 px²'}
                </div>
              </div>
              <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                <div className="text-slate-400 text-[10px]">OPTIMIZED SPACES</div>
                <div className="text-base font-black text-emerald-400">
                  {summary.totalRemovedCount} removed
                </div>
              </div>
              <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                <div className="text-slate-400 text-[10px]">ACTIVE MODULE</div>
                <div className="text-base font-black text-slate-200 truncate uppercase">
                  {activeTab}
                </div>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 p-2.5 overflow-x-auto custom-scrollbar border-b border-slate-800/60 text-[11px] font-mono bg-slate-950">
              <button
                type="button"
                onClick={() => setFilterType('ALL')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  filterType === 'ALL'
                    ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ALL ({summary.totalViolations})
              </button>
              {Object.entries(summary.violationsByType).map(([type, count]) => {
                if (count === 0) return null;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setFilterType(type)}
                    className={`px-2.5 py-1 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                      filterType === type
                        ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {type.replace(/_/g, ' ')} ({count})
                  </button>
                );
              })}
            </div>

            {/* Violations List or Clean State */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-3.5 space-y-3 max-h-[52vh]">
              {filteredViolations.length === 0 ? (
                <div className="p-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">No Layout Space Violations Found</h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                      All containers, hero cards, sliders, headers, and viewport heights comply with the
                      M2 Global Content Space Optimization standards.
                    </p>
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleSimulateGhost}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-700 text-xs font-mono inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Simulate Test Ghost Element to Verify One-Click Safe Removal
                    </button>
                  </div>
                </div>
              ) : (
                filteredViolations.map((v) => {
                  const safety = v.safetyAssessment;
                  const isRemoved = m2LayoutAuditService.isViolationRemoved(v.id);
                  const isProcessing = processingId === v.id;

                  return (
                    <div
                      key={v.id}
                      className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2.5 text-xs font-mono transition-all hover:border-slate-700 shadow-sm"
                    >
                      {/* Top Bar: Type, Component, Safety Classification Badge */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-bold ${
                              v.severity === 'ERROR' ? 'text-rose-400' : 'text-amber-400'
                            }`}
                          >
                            {v.type}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                            {v.componentName}
                          </span>
                        </div>

                        {/* Safety Classification Status Badge */}
                        <div className="flex items-center gap-1.5">
                          {isRemoved ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-[10px] font-bold">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              REMOVED ✓
                            </span>
                          ) : safety.status === 'SAFE_TO_REMOVE' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-[10px] font-bold">
                              <ShieldCheck className="w-3 h-3 text-emerald-400" />
                              SAFE TO REMOVE ({safety.confidenceScore}% CONFIDENCE)
                            </span>
                          ) : safety.status === 'SAFE_TO_REVIEW' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-950/80 border border-amber-500/60 text-amber-300 text-[10px] font-bold">
                              <Eye className="w-3 h-3 text-amber-400" />
                              SAFE TO REVIEW (MANUAL INSPECTION)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-[10px] font-bold">
                              <Lock className="w-3 h-3 text-slate-400" />
                              PROTECTED ELEMENT
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Description */}
                      <div className="text-slate-300 text-[11px] leading-relaxed">
                        {v.description}
                      </div>

                      {/* Measurable Space Panel (Spec 20 Requirement 5) */}
                      <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <div className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">
                            TARGET SOURCE ELEMENT
                          </div>
                          <div className="text-cyan-300 truncate font-mono">
                            &lt;{safety.elementTag} class="{safety.elementSelector}"&gt;
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">
                            MEASURED RECOVERABLE SPACE
                          </div>
                          <div className="text-emerald-300 font-bold font-mono">
                            {safety.recoveredSpace?.spaceDescription || v.measuredValue}
                          </div>
                        </div>
                      </div>

                      {/* Safety Reason & Assessment Details */}
                      <div className="text-[10px] text-slate-400 bg-slate-900/50 p-2 rounded-lg border border-slate-800/60">
                        <span className="text-slate-500 font-bold">SAFETY AUDIT: </span>
                        <span>{safety.reason}</span>
                        {safety.protectedReason && (
                          <span className="text-rose-300 block mt-0.5">
                            Policy Safeguard: {safety.protectedReason}
                          </span>
                        )}
                      </div>

                      {/* ONE-CLICK ACTION AREA (Requirement 10 & 11) */}
                      <div className="pt-1 flex items-center justify-between gap-2 flex-wrap border-t border-slate-800/80">
                        <div className="text-[10px] text-slate-500">
                          {isRemoved
                            ? 'Layout footprint eliminated • Automatic snapshot created'
                            : safety.status === 'SAFE_TO_REMOVE'
                            ? 'Safe-by-Design: Ready for one-click non-destructive layout recovery'
                            : 'Protected against automated removal'}
                        </div>

                        <div>
                          {isRemoved ? (
                            <div className="flex items-center gap-2">
                              <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Removed ✓
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRollback(v.id)}
                                disabled={isProcessing}
                                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <Undo2 className="w-3 h-3 text-cyan-400" />
                                Undo (Restore)
                              </button>
                            </div>
                          ) : safety.status === 'SAFE_TO_REMOVE' ? (
                            <button
                              type="button"
                              onClick={() => handleRemoveSpace(v.id)}
                              disabled={isProcessing}
                              className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md transition-all active:scale-95 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                              {isProcessing ? (
                                <>
                                  <RefreshCw className="w-3 h-3 animate-spin" />
                                  <span>Verifying & Removing...</span>
                                </>
                              ) : (
                                <>
                                  <Trash2 className="w-3 h-3" />
                                  <span>REMOVE SPACE</span>
                                </>
                              )}
                            </button>
                          ) : safety.status === 'SAFE_TO_REVIEW' ? (
                            <span className="text-[11px] text-amber-400/90 bg-amber-950/40 px-2.5 py-1 rounded-lg border border-amber-900/60 inline-flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              Manual Review Only
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700 inline-flex items-center gap-1">
                              <Lock className="w-3 h-3" />
                              Protected System Layout
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="p-3 border-t border-slate-800 bg-slate-900/60 flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>M2 Dynamic Layout Optimizer • Safe Space Removal Engine</span>
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg cursor-pointer transition-colors"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
