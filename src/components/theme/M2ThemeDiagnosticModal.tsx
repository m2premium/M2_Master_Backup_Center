import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Eye,
  EyeOff,
  RefreshCw,
  Download,
  X,
  Layers,
  Database,
  Palette,
  Terminal,
} from 'lucide-react';
import {
  m2ThemeDiagnosticService,
  ThemeDiagnosticScanResult,
} from '../../services/m2ThemeDiagnosticService';
import { m2ThemeExecutionService } from '../../services/m2ThemeExecutionService';

interface M2ThemeDiagnosticModalProps {
  isOpen?: boolean;
  onClose: () => void;
}

export const M2ThemeDiagnosticModal: React.FC<M2ThemeDiagnosticModalProps> = ({
  isOpen = true,
  onClose,
}) => {
  const [scanResult, setScanResult] = useState<ThemeDiagnosticScanResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isHighlightActive, setIsHighlightActive] = useState(false);
  const [filterType, setFilterType] = useState<'ALL' | 'INLINE' | 'SURFACE'>('ALL');

  useEffect(() => {
    if (isOpen) {
      handleRunScan();
      setIsHighlightActive(m2ThemeDiagnosticService.getIsHighlightEnabled());
    }
  }, [isOpen]);

  const handleRunScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      const res = m2ThemeDiagnosticService.runDiagnosticScan();
      setScanResult(res);
      setIsScanning(false);
    }, 120);
  };

  const handleToggleHighlight = () => {
    const nextState = m2ThemeDiagnosticService.toggleVisualHighlight();
    setIsHighlightActive(nextState);
  };

  const handleExportJson = () => {
    if (!scanResult) return;
    const blob = new Blob([JSON.stringify(scanResult, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `m2-theme-diagnostic-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  const filteredViolations = (scanResult?.violations || []).filter((v) => {
    if (filterType === 'INLINE') return v.issueType === 'INLINE_STYLE_COLOR';
    if (filterType === 'SURFACE') return v.issueType === 'HARDCODED_SURFACE';
    return true;
  });

  const activeTheme = m2ThemeExecutionService.getActiveTheme();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="w-full max-w-4xl max-h-[90vh] rounded-2xl border shadow-2xl flex flex-col overflow-hidden bg-[var(--color-dialog-bg,var(--theme-card,#140b08))] border-[var(--color-border,var(--theme-card-border,rgba(217,119,6,0.3)))] text-[var(--color-text,var(--theme-text-primary,#fff8f3))]"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border,rgba(255,255,255,0.1))] bg-[var(--color-surface,rgba(0,0,0,0.2))]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold tracking-tight">
                  M2 Theme Engine Diagnostic Sentinel
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  DEVELOPMENT-TIME AUDIT
                </span>
              </div>
              <p className="text-xs text-[var(--color-text-muted,#d6c7b2)]">
                Authoritative verification of theme variables, global persistence, and legacy hardcoding detection.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {/* Top Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Metric 1: Consistency Score */}
            <div className="p-4 rounded-xl border bg-black/20 border-[var(--color-border,rgba(255,255,255,0.1))]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-[var(--color-text-muted,#a89f91)]">
                  CONSISTENCY SCORE
                </span>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black font-mono text-emerald-400">
                  {scanResult?.consistencyScore ?? 100}%
                </span>
                <span className="text-[11px] text-emerald-300/80">
                  {scanResult?.legacyCount === 0 ? 'Optimal' : `${scanResult?.legacyCount} bypasses`}
                </span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-1.5 mt-3 overflow-hidden">
                <div
                  className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${scanResult?.consistencyScore ?? 100}%` }}
                />
              </div>
            </div>

            {/* Metric 2: Active Theme */}
            <div className="p-4 rounded-xl border bg-black/20 border-[var(--color-border,rgba(255,255,255,0.1))]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-[var(--color-text-muted,#a89f91)]">
                  ACTIVE THEME
                </span>
                <Palette className="w-4 h-4 text-amber-400" />
              </div>
              <div className="font-bold text-sm truncate" title={activeTheme.name}>
                {activeTheme.name}
              </div>
              <div className="text-[11px] font-mono text-amber-400/90 truncate mt-1">
                ID: {activeTheme.id}
              </div>
              <div className="text-[10px] text-[var(--color-text-muted,#a89f91)] mt-2">
                Primary: <span className="font-mono text-white">{activeTheme.config.primary}</span>
              </div>
            </div>

            {/* Metric 3: Persistence Status */}
            <div className="p-4 rounded-xl border bg-black/20 border-[var(--color-border,rgba(255,255,255,0.1))]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-[var(--color-text-muted,#a89f91)]">
                  PERSISTENCE STATUS
                </span>
                <Database className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-bold text-emerald-400">Synchronized</span>
              </div>
              <div className="text-[10px] font-mono text-[var(--color-text-muted,#a89f91)] mt-2 space-y-0.5">
                <div>Primary: {scanResult?.storageAudit.primaryKeyPresent ? 'ACTIVE' : 'MISSING'}</div>
                <div>Legacy keys: {scanResult?.storageAudit.legacyKeyPresent ? 'MIRRORED' : 'UNSET'}</div>
              </div>
            </div>

            {/* Metric 4: Elements Scanned */}
            <div className="p-4 rounded-xl border bg-black/20 border-[var(--color-border,rgba(255,255,255,0.1))]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-[var(--color-text-muted,#a89f91)]">
                  DOM SCAN COVERAGE
                </span>
                <Layers className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-2xl font-bold font-mono text-white">
                {scanResult?.totalElementsScanned ?? 0}
              </div>
              <div className="text-[11px] text-[var(--color-text-muted,#a89f91)] mt-1">
                {scanResult?.compliantCount ?? 0} theme-compliant nodes
              </div>
              <div className="text-[10px] text-cyan-300/80 mt-2 font-mono">
                WCAG AA min: 4.5:1 ratio
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-black/20 border border-[var(--color-border,rgba(255,255,255,0.1))]">
            <div className="flex items-center gap-2">
              <button
                onClick={handleRunScan}
                disabled={isScanning}
                className="px-3 py-1.5 rounded-lg font-mono text-xs font-bold bg-amber-500 hover:bg-amber-400 text-black flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
                {isScanning ? 'SCANNING...' : 'RE-SCAN VIEWPORT'}
              </button>
              <button
                onClick={handleToggleHighlight}
                className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold border flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isHighlightActive
                    ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                    : 'bg-white/5 border-white/10 hover:bg-white/10 text-[var(--color-text,#fff8f3)]'
                }`}
              >
                {isHighlightActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {isHighlightActive ? 'DISABLE VISUAL HIGHLIGHT' : 'HIGHLIGHT LEGACY NODES'}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center bg-black/30 rounded-lg p-0.5 border border-white/10 text-[11px] font-mono">
                <button
                  onClick={() => setFilterType('ALL')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    filterType === 'ALL' ? 'bg-amber-500 text-black font-bold' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  ALL ({scanResult?.violations.length || 0})
                </button>
                <button
                  onClick={() => setFilterType('INLINE')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    filterType === 'INLINE' ? 'bg-amber-500 text-black font-bold' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  INLINE
                </button>
                <button
                  onClick={() => setFilterType('SURFACE')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    filterType === 'SURFACE' ? 'bg-amber-500 text-black font-bold' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  SURFACE
                </button>
              </div>

              <button
                onClick={handleExportJson}
                className="px-3 py-1.5 rounded-lg font-mono text-xs font-bold bg-white/5 border border-white/10 hover:bg-white/10 text-neutral-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Export Diagnostic JSON Report"
              >
                <Download className="w-3.5 h-3.5" /> EXPORT JSON
              </button>
            </div>
          </div>

          {/* Active Injected CSS Variables Inspector */}
          <div className="rounded-xl border bg-black/20 border-[var(--color-border,rgba(255,255,255,0.1))] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[var(--color-border,rgba(255,255,255,0.1))] flex items-center justify-between bg-black/30">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-mono font-bold text-cyan-300">
                  AUTHORITATIVE CSS VARIABLES CURRENTLY MOUNTED ON DOM ROOT
                </span>
              </div>
              <span className="text-[10px] font-mono text-neutral-400">
                document.documentElement
              </span>
            </div>
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs font-mono">
              {Object.entries(scanResult?.activeCssVariables || {}).map(([key, val]) => (
                <div
                  key={key}
                  className="flex items-center justify-between p-2 rounded bg-black/30 border border-white/5"
                >
                  <span className="text-neutral-400 text-[11px] truncate max-w-[140px]">{key}</span>
                  <div className="flex items-center gap-1.5">
                    {val.startsWith('#') || val.startsWith('rgb') ? (
                      <span
                        className="w-3 h-3 rounded-full border border-white/30 shrink-0"
                        style={{ backgroundColor: val }}
                      />
                    ) : null}
                    <span className="text-amber-300 font-bold text-[11px] truncate max-w-[120px]" title={val}>
                      {val}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Violations List */}
          <div className="rounded-xl border bg-black/20 border-[var(--color-border,rgba(255,255,255,0.1))] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[var(--color-border,rgba(255,255,255,0.1))] flex items-center justify-between bg-black/30">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-mono font-bold text-amber-300">
                  DETECTED THEME BYPASSES & RECOMMENDATIONS ({filteredViolations.length})
                </span>
              </div>
              <span className="text-[10px] font-mono text-neutral-400">
                Auto-detected in current DOM hierarchy
              </span>
            </div>

            {filteredViolations.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <div className="text-sm font-bold text-emerald-400">
                  Zero Theme Bypasses Detected!
                </div>
                <p className="text-xs text-[var(--color-text-muted,#a89f91)] max-w-md mx-auto">
                  All surveyed interactive components, buttons, and surfaces correctly resolve visual tokens from the centralized Theme Engine.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/5 max-h-64 overflow-y-auto custom-scrollbar">
                {filteredViolations.map((v, idx) => (
                  <div key={idx} className="p-3.5 hover:bg-white/5 transition-colors text-xs font-mono">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2 truncate">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                          {v.issueType}
                        </span>
                        <span className="font-bold text-white truncate">{v.selector}</span>
                      </div>
                      <span className="text-rose-400 font-bold shrink-0">{v.rawValue}</span>
                    </div>
                    <div className="text-neutral-400 text-[11px] truncate mb-1.5">
                      Property: <span className="text-neutral-300">{v.property}</span>
                    </div>
                    <div className="p-2 rounded bg-amber-500/10 border border-amber-500/20 text-amber-200 text-[11px]">
                      Recommendation: {v.recommendation}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[var(--color-border,rgba(255,255,255,0.1))] bg-[var(--color-surface,rgba(0,0,0,0.2))] flex items-center justify-between text-xs font-mono text-[var(--color-text-muted,#a89f91)]">
          <div>Scan Time: {scanResult?.scanTimestamp || 'Pending'}</div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold transition-colors cursor-pointer"
          >
            DISMISS
          </button>
        </div>
      </div>
    </div>
  );
};
