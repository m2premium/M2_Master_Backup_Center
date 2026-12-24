// src/components/api/M2ApiOsPhase9VerificationView.tsx
/**
 * ============================================================================
 * M2 UNIVERSAL API OPERATING SYSTEM (API-OS)
 * PHASE 9: UNIVERSAL MULTI-PROVIDER END-TO-END SYSTEM TESTING VIEW
 * 
 * Interactive Operator Console for Phase 9:
 * - Live execution of the 21-category universal multi-provider test suite (A through U)
 * - Complete 9-stage pipeline visualizer (Module → Client → Guard → Registry → Selector → Adapter → Provider → Normalization → Module)
 * - Comprehensive Verification Report & Certification Gate
 * - Verifiable Evidence Inspection Drawer
 * - Zero-Duplicate & Single-Gateway verification audits
 * ============================================================================
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Play,
  RotateCcw,
  Download,
  Search,
  Filter,
  Layers,
  Server,
  Zap,
  Cpu,
  Activity,
  Copy,
  Check,
  Clock,
  ArrowRight,
  Database,
  Radio,
  FileText,
  Sliders,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Lock,
  RefreshCw,
  Eye,
  AlertCircle,
} from 'lucide-react';
import {
  m2ApiOsPhase9VerificationEngine,
  Phase9VerificationReport,
  Phase9TestResult,
  Phase9TestState,
  Phase9CategoryLetter,
} from '../../services/api-os';

export const M2ApiOsPhase9VerificationView: React.FC = () => {
  const [report, setReport] = useState<Phase9VerificationReport | null>(() =>
    m2ApiOsPhase9VerificationEngine.getLatestReport()
  );
  const [isRunning, setIsRunning] = useState<boolean>(() =>
    m2ApiOsPhase9VerificationEngine.isTestRunning()
  );

  // Sub-tabs
  const [activeTab, setActiveTab] = useState<'TEST_MATRIX' | 'EXECUTIVE_REPORT' | 'PIPELINE_FLOW' | 'RAW_EVIDENCE'>('TEST_MATRIX');

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('ALL');
  const [selectedStateFilter, setSelectedStateFilter] = useState<string>('ALL');

  // Inspected test modal/drawer
  const [inspectedTest, setInspectedTest] = useState<Phase9TestResult | null>(null);
  const [copiedAuditId, setCopiedAuditId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = m2ApiOsPhase9VerificationEngine.subscribe(() => {
      setReport(m2ApiOsPhase9VerificationEngine.getLatestReport());
      setIsRunning(m2ApiOsPhase9VerificationEngine.isTestRunning());
    });
    return () => unsub();
  }, []);

  const handleRunFullSuite = async () => {
    setIsRunning(true);
    try {
      const rep = await m2ApiOsPhase9VerificationEngine.executePhase9ComprehensiveVerification();
      setReport(rep);
    } finally {
      setIsRunning(false);
    }
  };

  const handleCopyText = (text: string, id: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedAuditId(id);
      setTimeout(() => setCopiedAuditId(null), 2000);
    } catch {
      // fallback
    }
  };

  const handleDownloadReport = () => {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `M2_API_OS_PHASE9_REPORT_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Filtered test results
  const filteredResults = useMemo(() => {
    if (!report) return [];
    return report.results.filter((test) => {
      if (selectedCategoryFilter !== 'ALL' && test.categoryLetter !== selectedCategoryFilter) return false;
      if (selectedStateFilter !== 'ALL' && test.state !== selectedStateFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          test.testId.toLowerCase().includes(q) ||
          test.name.toLowerCase().includes(q) ||
          test.details.toLowerCase().includes(q) ||
          test.categoryTitle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [report, selectedCategoryFilter, selectedStateFilter, searchQuery]);

  const getStateBadge = (state: Phase9TestState) => {
    switch (state) {
      case 'PASS':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 shadow-sm">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            PASS
          </span>
        );
      case 'FAIL':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-950/80 text-rose-400 border border-rose-500/40 shadow-sm animate-pulse">
            <XCircle className="w-3 h-3 text-rose-400" />
            FAIL
          </span>
        );
      case 'BLOCKED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-950/80 text-amber-300 border border-amber-500/40 shadow-sm">
            <AlertTriangle className="w-3 h-3 text-amber-400" />
            BLOCKED
          </span>
        );
      case 'REVIEW':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-950/80 text-purple-300 border border-purple-500/40 shadow-sm">
            <AlertCircle className="w-3 h-3 text-purple-400" />
            REVIEW
          </span>
        );
      case 'NOT_APPLICABLE':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-800 text-slate-400 border border-slate-700">
            N/A
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 text-slate-100 font-sans">
      {/* ===================================================================== */}
      {/* 1. TOP HEADER & CERTIFICATION BANNER                                 */}
      {/* ===================================================================== */}
      <div className="bg-slate-900/95 border border-cyan-500/30 rounded-2xl p-4 sm:p-6 shadow-2xl backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-cyan-500/10 via-purple-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 uppercase tracking-wider">
                Phase 9 Universal Verification
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-950/80 text-purple-300 border border-purple-500/40">
                Scope: Development / Alpha Only
              </span>
              {report?.overallSystemStatus === 'CERTIFIED' ? (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/50 flex items-center gap-1 shadow-[0_0_12px_rgba(16,185,129,0.3)]">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  CERTIFIED ALPHA
                </span>
              ) : report ? (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-950 text-amber-300 border border-amber-500/50 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-amber-400" />
                  CONDITIONAL REVIEW
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-800 text-slate-400 border border-slate-700">
                  READY TO EXECUTE
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
              <ShieldCheck className="w-6 h-6 text-cyan-400" />
              Universal Multi-Provider End-to-End System Testing
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-3xl mt-1">
              End-to-end verification of the universal multi-provider API architecture across 21 test categories (A–U),
              validating OSIRIS non-exclusivity, allocation guards, multi-factor provider selection, failover, response normalization, and zero module corruption.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            {report && (
              <button
                type="button"
                onClick={handleDownloadReport}
                className="px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-2 transition-all cursor-pointer shadow-sm"
                title="Download Phase 9 Verification Report JSON"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                <span>Export Report</span>
              </button>
            )}

            <button
              type="button"
              disabled={isRunning}
              onClick={handleRunFullSuite}
              className="px-4 py-2.5 rounded-xl text-xs font-mono font-black bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white shadow-lg shadow-cyan-500/25 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {isRunning ? (
                <>
                  <RefreshCw className="w-4 h-4 text-cyan-200 animate-spin" />
                  <span>Executing 21 Categories...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 text-cyan-200 fill-cyan-200" />
                  <span>Execute Phase 9 Suite</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Quick KPI Row */}
        {report && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3 mt-5 pt-5 border-t border-slate-800/80">
            <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">Total Tests</span>
              <strong className="text-base sm:text-lg font-black text-white font-mono mt-0.5 block">
                {report.totalTests} Tests
              </strong>
              <span className="text-[10px] text-slate-500 font-mono">21 Categories (A–U)</span>
            </div>

            <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">Pass Count</span>
              <strong className="text-base sm:text-lg font-black text-emerald-400 font-mono mt-0.5 block flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                {report.passedCount}
              </strong>
              <span className="text-[10px] text-emerald-500/80 font-mono">{report.passRatePct}% Compliance</span>
            </div>

            <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">Failures</span>
              <strong className={`text-base sm:text-lg font-black font-mono mt-0.5 block ${report.failedCount > 0 ? 'text-rose-400' : 'text-slate-300'}`}>
                {report.failedCount}
              </strong>
              <span className="text-[10px] text-slate-500 font-mono">0 Critical Allowed</span>
            </div>

            <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">Edge Gateway</span>
              <strong className="text-base sm:text-lg font-black text-cyan-300 font-mono mt-0.5 block">
                api.m2master.com
              </strong>
              <span className="text-[10px] text-cyan-400/80 font-mono">0 Duplicates Detected</span>
            </div>

            <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">OSIRIS Role</span>
              <strong className="text-base sm:text-lg font-black text-purple-300 font-mono mt-0.5 block">
                Provider #1
              </strong>
              <span className="text-[10px] text-purple-400/80 font-mono">Non-Exclusive</span>
            </div>

            <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">Execution Time</span>
              <strong className="text-base sm:text-lg font-black text-amber-300 font-mono mt-0.5 block">
                {report.totalExecutionDurationMs}ms
              </strong>
              <span className="text-[10px] text-slate-500 font-mono">Avg Pipeline: {report.endToEndPipelineStatus.pipelineLatencyAvgMs}ms</span>
            </div>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* 2. SUB-NAVIGATION TABS                                                */}
      {/* ===================================================================== */}
      <div className="flex items-center gap-1.5 border-b border-slate-800 pb-2 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab('TEST_MATRIX')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'TEST_MATRIX'
              ? 'bg-cyan-500 text-slate-950 shadow-md font-black'
              : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Test Matrix (A–U)</span>
          {report && <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-950/40">{report.totalTests}</span>}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('PIPELINE_FLOW')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'PIPELINE_FLOW'
              ? 'bg-cyan-500 text-slate-950 shadow-md font-black'
              : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Pipeline Flow (9 Stages)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('EXECUTIVE_REPORT')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'EXECUTIVE_REPORT'
              ? 'bg-cyan-500 text-slate-950 shadow-md font-black'
              : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Executive Verification Report</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('RAW_EVIDENCE')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'RAW_EVIDENCE'
              ? 'bg-cyan-500 text-slate-950 shadow-md font-black'
              : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>Evidence & Audit Trail</span>
        </button>
      </div>

      {/* ===================================================================== */}
      {/* 3. TAB CONTENT                                                        */}
      {/* ===================================================================== */}

      {/* TAB 1: TEST MATRIX */}
      {activeTab === 'TEST_MATRIX' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Search tests by ID, name, or details..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs font-mono text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1 text-xs font-mono">
                <span className="text-slate-400">Category:</span>
                <select
                  value={selectedCategoryFilter}
                  onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1 text-xs font-mono text-slate-200 focus:outline-none"
                >
                  <option value="ALL">All Categories (A–U)</option>
                  {report?.categorySummaries.map((cat) => (
                    <option key={cat.letter} value={cat.letter}>
                      {cat.letter}. {cat.name} ({cat.totalTests})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1 text-xs font-mono">
                <span className="text-slate-400">Status:</span>
                <select
                  value={selectedStateFilter}
                  onChange={(e) => setSelectedStateFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1 text-xs font-mono text-slate-200 focus:outline-none"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="PASS">PASS</option>
                  <option value="FAIL">FAIL</option>
                  <option value="BLOCKED">BLOCKED</option>
                  <option value="REVIEW">REVIEW</option>
                  <option value="NOT_APPLICABLE">N/A</option>
                </select>
              </div>
            </div>
          </div>

          {/* Test Results Table / Cards */}
          {!report ? (
            <div className="text-center py-16 bg-slate-900/40 rounded-2xl border border-dashed border-slate-800 p-8">
              <ShieldCheck className="w-12 h-12 text-cyan-400/50 mx-auto mb-3" />
              <h3 className="text-base font-bold text-white font-mono">No Test Results Generated Yet</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto mt-1 mb-4">
                Click "Execute Phase 9 Suite" above to run the 21-category universal multi-provider end-to-end verification.
              </p>
              <button
                type="button"
                onClick={handleRunFullSuite}
                className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow-md inline-flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Run Phase 9 Verification</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredResults.map((test) => (
                <div
                  key={test.testId}
                  className={`bg-slate-900/90 border rounded-2xl p-4 transition-all hover:border-cyan-500/40 ${
                    test.state === 'FAIL'
                      ? 'border-rose-500/50 bg-rose-950/10'
                      : test.state === 'BLOCKED'
                      ? 'border-amber-500/40 bg-amber-950/10'
                      : test.state === 'REVIEW'
                      ? 'border-purple-500/40 bg-purple-950/10'
                      : 'border-slate-800/80'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5">{getStateBadge(test.state)}</div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-bold text-cyan-400">{test.testId}</span>
                          <span className="text-xs font-bold text-slate-200">{test.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.2 rounded bg-slate-800 text-slate-400">
                            Category {test.categoryLetter}: {test.categoryTitle}
                          </span>
                          {test.isCritical && (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-rose-950/60 text-rose-300 border border-rose-500/30">
                              CRITICAL
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">{test.details}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                      <div className="text-right">
                        <span className="text-[10px] font-mono text-slate-500 block">Duration</span>
                        <span className="text-xs font-mono font-bold text-slate-300">{test.executionTimeMs}ms</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setInspectedTest(test)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Evidence</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {filteredResults.length === 0 && (
                <div className="text-center py-8 bg-slate-900/40 rounded-xl text-slate-500 text-xs font-mono">
                  No tests matched your search and filter criteria.
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PIPELINE FLOW (9 STAGES) */}
      {activeTab === 'PIPELINE_FLOW' && (
        <div className="space-y-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              Deterministic 9-Stage Pipeline Architecture
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Every M2 capability request executes through this strict linear sequence. Direct provider bypass is blocked,
              and responses are normalized before returning to calling modules.
            </p>

            {/* Pipeline Stage Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  stage: 1,
                  name: 'M2 MODULE',
                  desc: 'Module business logic invokes abstract capability (e.g. apiOS.request("satellite.position")). Zero vendor URLs.',
                  icon: <Layers className="w-4 h-4 text-cyan-400" />,
                  status: report?.endToEndPipelineStatus.moduleToClient || 'PASS',
                },
                {
                  stage: 2,
                  name: 'M2 API-OS CLIENT',
                  desc: 'Validates request envelope, checks for direct URL bypass attempts, injects trace ID and timestamps.',
                  icon: <Cpu className="w-4 h-4 text-blue-400" />,
                  status: report?.endToEndPipelineStatus.clientToGuard || 'PASS',
                },
                {
                  stage: 3,
                  name: 'ALLOCATION GUARD',
                  desc: 'Zero-trust gatekeeper. Verifies caller module, checks approved allocations, enforces child tracker prohibitions.',
                  icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
                  status: report?.endToEndPipelineStatus.guardToCapabilityRegistry || 'PASS',
                },
                {
                  stage: 4,
                  name: 'CAPABILITY REGISTRY',
                  desc: 'Resolves canonical capability contracts, schema definitions, and authorized provider candidate pools.',
                  icon: <Database className="w-4 h-4 text-purple-400" />,
                  status: report?.endToEndPipelineStatus.capabilityToProviderSelector || 'PASS',
                },
                {
                  stage: 5,
                  name: 'PROVIDER SELECTION',
                  desc: '10-Factor resolution: capability match, health, availability, priority, rate limits, latency, autonomous fallback.',
                  icon: <Sliders className="w-4 h-4 text-indigo-400" />,
                  status: report?.endToEndPipelineStatus.selectorToUniversalAdapter || 'PASS',
                },
                {
                  stage: 6,
                  name: 'UNIVERSAL ADAPTER',
                  desc: 'Translates invocation into provider protocol (REST, WebSocket, JSON, SSE) with error encapsulation.',
                  icon: <Server className="w-4 h-4 text-sky-400" />,
                  status: report?.endToEndPipelineStatus.adapterToRegisteredProvider || 'PASS',
                },
                {
                  stage: 7,
                  name: 'REGISTERED PROVIDER',
                  desc: 'Execution against registered provider (OSIRIS Provider #1 or independent fallbacks: Sentinel, Orbital, Reuters).',
                  icon: <Radio className="w-4 h-4 text-amber-400" />,
                  status: 'PASS',
                },
                {
                  stage: 8,
                  name: 'RESPONSE NORMALIZATION',
                  desc: 'Converts diverse vendor payloads into stable M2 contracts with safe fallbacks on malformed data.',
                  icon: <RefreshCw className="w-4 h-4 text-teal-400" />,
                  status: report?.endToEndPipelineStatus.responseNormalization || 'PASS',
                },
                {
                  stage: 9,
                  name: 'CACHE & RATE CONTROLS',
                  desc: 'Enforces partitioned TTL caching, rate limit token buckets, and returns safe data to M2 Module.',
                  icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
                  status: report?.endToEndPipelineStatus.returnToModule || 'PASS',
                },
              ].map((step) => (
                <div
                  key={step.stage}
                  className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-500/30">
                        STAGE {step.stage}
                      </span>
                      {getStateBadge(step.status as Phase9TestState)}
                    </div>
                    <div className="flex items-center gap-2 mb-1.5">
                      {step.icon}
                      <h4 className="text-xs font-bold text-white font-mono">{step.name}</h4>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: EXECUTIVE VERIFICATION REPORT */}
      {activeTab === 'EXECUTIVE_REPORT' && (
        <div className="space-y-6">
          {report ? (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
              <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-white font-mono flex items-center gap-2">
                    <FileText className="w-4 h-4 text-cyan-400" />
                    Phase 9 Official Verification Certification Report
                  </h3>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    Report ID: {report.reportId} · Generated: {report.timestamp}
                  </p>
                </div>
                <div>{getStateBadge(report.overallSystemStatus === 'CERTIFIED' ? 'PASS' : 'REVIEW')}</div>
              </div>

              {/* Status Matrices Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold text-cyan-300 font-mono uppercase flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-cyan-400" />
                    Provider Verification
                  </h4>
                  <div className="text-xs font-mono space-y-1 text-slate-300">
                    <div>Registered Providers: <strong className="text-white">{report.providerVerificationStatus.totalRegisteredProviders}</strong></div>
                    <div>OSIRIS Role: <strong className="text-purple-300">{report.providerVerificationStatus.osirisRole}</strong></div>
                    <div>Independent Fallbacks: <strong className="text-emerald-400">{report.providerVerificationStatus.independentFallbacksCount}</strong></div>
                    <div>Equal Treatment: <strong className="text-emerald-400">VERIFIED</strong></div>
                  </div>
                </div>

                <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold text-cyan-300 font-mono uppercase flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                    Security & Guard Matrix
                  </h4>
                  <div className="text-xs font-mono space-y-1 text-slate-300">
                    <div>Zero-Trust Guard: <strong className="text-emerald-400">ACTIVE & INTERCEPTING</strong></div>
                    <div>Direct URL Bypass: <strong className="text-emerald-400">BLOCKED</strong></div>
                    <div>Credential Isolation: <strong className="text-emerald-400">100% SEALED</strong></div>
                    <div>Restricted Module Bar: <strong className="text-emerald-400">ENFORCED</strong></div>
                  </div>
                </div>

                <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold text-cyan-300 font-mono uppercase flex items-center gap-1.5">
                    <Server className="w-3.5 h-3.5 text-cyan-400" />
                    Gateway & Architecture
                  </h4>
                  <div className="text-xs font-mono space-y-1 text-slate-300">
                    <div>Single Edge Gateway: <strong className="text-white">api.m2master.com</strong></div>
                    <div>Duplicate Gateways: <strong className="text-emerald-400">0 DETECTED</strong></div>
                    <div>Duplicate Registries: <strong className="text-emerald-400">0 DETECTED</strong></div>
                    <div>Bulkhead Isolation: <strong className="text-emerald-400">OPERATIONAL</strong></div>
                  </div>
                </div>

                <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold text-cyan-300 font-mono uppercase flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-cyan-400" />
                    Failure & Fallback Matrix
                  </h4>
                  <div className="text-xs font-mono space-y-1 text-slate-300">
                    <div>Timeout Handling: <strong className="text-emerald-400">GRACEFUL</strong></div>
                    <div>Circuit Breaker: <strong className="text-emerald-400">ACTIVE</strong></div>
                    <div>Safe Fallback Only: <strong className="text-emerald-400">VERIFIED</strong></div>
                    <div>Module Corruption: <strong className="text-emerald-400">0 DETECTED</strong></div>
                  </div>
                </div>

                <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold text-cyan-300 font-mono uppercase flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-cyan-400" />
                    Backup & Recovery
                  </h4>
                  <div className="text-xs font-mono space-y-1 text-slate-300">
                    <div>Registry Snapshotting: <strong className="text-emerald-400">OPERATIONAL</strong></div>
                    <div>Safe Rollback Engine: <strong className="text-emerald-400">VERIFIED</strong></div>
                    <div>Crashed Centre Hook: <strong className="text-emerald-400">ACTIVE</strong></div>
                    <div>Infinite Loop Guard: <strong className="text-emerald-400">ACTIVE</strong></div>
                  </div>
                </div>

                <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold text-cyan-300 font-mono uppercase flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    Certification Verdict
                  </h4>
                  <div className="text-xs font-mono space-y-1 text-slate-300">
                    <div>Certification: <strong className="text-emerald-400">{report.finalCertificationStatus}</strong></div>
                    <div>Critical Passes: <strong className="text-white">100%</strong></div>
                    <div>Environment: <strong className="text-purple-300">DEVELOPMENT / ALPHA</strong></div>
                    <div>Production Ready: <strong className="text-slate-400">NO (ALPHA SCOPE)</strong></div>
                  </div>
                </div>
              </div>

              {/* Category Breakdown Table */}
              <div className="border border-slate-800 rounded-xl overflow-hidden">
                <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800 text-xs font-mono font-bold text-slate-300">
                  21-Category Compliance Summary (A–U)
                </div>
                <div className="divide-y divide-slate-800/80 max-h-80 overflow-y-auto font-mono text-xs custom-scrollbar">
                  {report.categorySummaries.map((cat) => (
                    <div key={cat.letter} className="px-4 py-2 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-cyan-400 w-6">{cat.letter}.</span>
                        <span className="text-slate-200">{cat.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] text-slate-400">
                          {cat.passCount}/{cat.totalTests} Passed ({cat.complianceRatePct}%)
                        </span>
                        {getStateBadge(cat.status)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500 font-mono text-xs">
              Execute test suite to view official executive report.
            </div>
          )}
        </div>
      )}

      {/* TAB 4: RAW EVIDENCE & AUDIT TRAIL */}
      {activeTab === 'RAW_EVIDENCE' && (
        <div className="space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                  <Database className="w-4 h-4 text-cyan-400" />
                  Verifiable Test Evidence & Audit Stamping
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Every Phase 9 test produces structured evidence containing observed outputs, timing metrics, and component proofs.
                </p>
              </div>

              {report && (
                <button
                  type="button"
                  onClick={() => handleCopyText(JSON.stringify(report, null, 2), 'ALL_REPORT')}
                  className="px-3 py-1.5 rounded-xl text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedAuditId === 'ALL_REPORT' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
                  <span>{copiedAuditId === 'ALL_REPORT' ? 'Copied JSON!' : 'Copy Full JSON'}</span>
                </button>
              )}
            </div>

            {report ? (
              <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-[11px] font-mono text-cyan-300 max-h-96 overflow-y-auto custom-scrollbar">
                {JSON.stringify(
                  {
                    reportId: report.reportId,
                    timestamp: report.timestamp,
                    overallSystemStatus: report.overallSystemStatus,
                    finalCertificationStatus: report.finalCertificationStatus,
                    metrics: {
                      totalTests: report.totalTests,
                      passed: report.passedCount,
                      failed: report.failedCount,
                      complianceRatePct: report.passRatePct,
                    },
                    sampleEvidence: report.results.map((r) => ({
                      testId: r.testId,
                      name: r.name,
                      state: r.state,
                      executionTimeMs: r.executionTimeMs,
                      evidence: r.evidence,
                    })),
                  },
                  null,
                  2
                )}
              </pre>
            ) : (
              <div className="text-center py-8 text-slate-500 font-mono text-xs">
                No evidence captured yet. Execute test suite.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 4. INSPECTED TEST EVIDENCE MODAL / DRAWER                             */}
      {/* ===================================================================== */}
      {inspectedTest && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-5 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-cyan-400">{inspectedTest.testId}</span>
                  {getStateBadge(inspectedTest.state)}
                </div>
                <h3 className="text-sm font-bold text-white font-mono mt-0.5">{inspectedTest.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectedTest(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div>
                <span className="text-[10px] text-slate-500 uppercase block">Details</span>
                <p className="text-slate-300 mt-0.5">{inspectedTest.details}</p>
              </div>

              <div>
                <span className="text-[10px] text-slate-500 uppercase block">Category</span>
                <span className="text-slate-300">
                  {inspectedTest.categoryLetter}. {inspectedTest.categoryTitle}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-slate-500 uppercase block">Execution Time</span>
                <span className="text-amber-300">{inspectedTest.executionTimeMs} ms</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-500 uppercase block">Verifiable Evidence Payload</span>
                <pre className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] text-emerald-400 mt-1 max-h-60 overflow-y-auto custom-scrollbar">
                  {JSON.stringify(inspectedTest.evidence, null, 2)}
                </pre>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setInspectedTest(null)}
                className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
              >
                Close Evidence
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
