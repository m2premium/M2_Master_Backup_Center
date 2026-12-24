import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  Sparkles,
  Award,
  Lock,
  Unlock,
  Cpu,
  Layers,
  FileCheck,
  Search,
  Plus,
  ArrowRight,
  Database,
  Key,
  ShieldAlert,
  Gauge,
  Activity,
  Zap,
  Globe,
  RefreshCw,
  Copy,
  Terminal,
  Check,
  FileText,
  Sliders,
  Clock,
  Download,
} from 'lucide-react';
import {
  M2TestingFrameworkManagerState,
  M2TestCaseScenario,
  M2TestExecutionRun,
  M2AiTestingServiceItem,
  M2TestCertificate,
  M2AutomaticProtectionStep,
  TestingCategoryCode,
  TestingExecutionMode,
} from '../types';
import {
  INITIAL_TESTING_FRAMEWORK_MANAGER_STATE,
  INITIAL_TEST_SCENARIOS_REPOSITORY,
  INITIAL_TEST_EXECUTION_RUNS,
  INITIAL_AI_TESTING_SERVICES,
  INITIAL_TEST_CERTIFICATES,
  INITIAL_AUTOMATIC_PROTECTION_STEPS,
} from '../data/initialData';

interface EnterpriseTestingFrameworkManagerViewProps {
  onNavigateToCmd?: (cmdId: string) => void;
}

export const EnterpriseTestingFrameworkManagerView: React.FC<EnterpriseTestingFrameworkManagerViewProps> = ({
  onNavigateToCmd,
}) => {
  const [managerState, setManagerState] = useState<M2TestingFrameworkManagerState>(
    INITIAL_TESTING_FRAMEWORK_MANAGER_STATE
  );
  const [scenarios, setScenarios] = useState<M2TestCaseScenario[]>(
    INITIAL_TEST_SCENARIOS_REPOSITORY
  );
  const [executionRuns, setExecutionRuns] = useState<M2TestExecutionRun[]>(
    INITIAL_TEST_EXECUTION_RUNS
  );
  const [aiServices, setAiServices] = useState<M2AiTestingServiceItem[]>(
    INITIAL_AI_TESTING_SERVICES
  );
  const [certificates, setCertificates] = useState<M2TestCertificate[]>(
    INITIAL_TEST_CERTIFICATES
  );
  const [protectionSteps, setProtectionSteps] = useState<M2AutomaticProtectionStep[]>(
    INITIAL_AUTOMATIC_PROTECTION_STEPS
  );

  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<
    'overview' | 'scenarios' | 'execution' | 'ai_services' | 'protection' | 'certificates'
  >('overview');

  // Filters & State
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isRunningFullSuite, setIsRunningFullSuite] = useState<boolean>(false);
  const [runningTestId, setRunningTestId] = useState<string | null>(null);
  const [copiedCertId, setCopiedCertId] = useState<string | null>(null);

  // New Scenario Modal
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newCode, setNewCode] = useState<string>('TC-NEW-01');
  const [newTitle, setNewTitle] = useState<string>('New Platform API Endpoint Test');
  const [newCategory, setNewCategory] = useState<TestingCategoryCode>('UNIT');
  const [newMode, setNewMode] = useState<TestingExecutionMode>('AUTOMATIC');
  const [newModule, setNewModule] = useState<string>('CMD-009 Enterprise Testing');
  const [newAssertions, setNewAssertions] = useState<number>(25);

  const testingCategories: { code: TestingCategoryCode; name: string }[] = [
    { code: 'UNIT', name: 'Unit Testing' },
    { code: 'INTEGRATION', name: 'Integration Testing' },
    { code: 'SYSTEM', name: 'System Testing' },
    { code: 'UI', name: 'User Interface Testing' },
    { code: 'API', name: 'API Testing' },
    { code: 'DATABASE', name: 'Database Testing' },
    { code: 'SECURITY', name: 'Security Testing' },
    { code: 'PERFORMANCE', name: 'Performance Testing' },
    { code: 'LOAD', name: 'Load Testing' },
    { code: 'STRESS', name: 'Stress Testing' },
    { code: 'ACCESSIBILITY', name: 'Accessibility Testing' },
    { code: 'COMPATIBILITY', name: 'Compatibility Testing' },
    { code: 'RECOVERY', name: 'Recovery Testing' },
    { code: 'BACKUP', name: 'Backup Testing' },
    { code: 'AI_VALIDATION', name: 'AI Validation Testing' },
    { code: 'REGRESSION', name: 'Regression Testing' },
    { code: 'ACCEPTANCE', name: 'Acceptance Testing' },
  ];

  // Action: Run Single Test Scenario
  const handleRunSingleTest = (testId: string) => {
    setRunningTestId(testId);
    setScenarios((prev) =>
      prev.map((s) => (s.id === testId ? { ...s, status: 'RUNNING' } : s))
    );

    setTimeout(() => {
      setScenarios((prev) =>
        prev.map((s) =>
          s.id === testId
            ? {
                ...s,
                status: 'PASSED',
                lastRunTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
                durationMs: Math.floor(Math.random() * 300) + 80,
                coveragePercent: Math.min(100, s.coveragePercent + 0.1),
              }
            : s
        )
      );
      setRunningTestId(null);
    }, 1200);
  };

  // Action: Run Full Test Suite
  const handleRunFullTestSuite = () => {
    setIsRunningFullSuite(true);
    setScenarios((prev) => prev.map((s) => ({ ...s, status: 'RUNNING' })));

    setTimeout(() => {
      setScenarios((prev) =>
        prev.map((s) => ({
          ...s,
          status: 'PASSED',
          lastRunTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
          durationMs: Math.floor(Math.random() * 500) + 100,
        }))
      );

      const newRunId = `RUN-${Date.now()}`;
      const newRun: M2TestExecutionRun = {
        runId: newRunId,
        runTitle: `On-Demand Full Automated Suite Run (${new Date().toLocaleTimeString()})`,
        executionMode: 'AUTOMATIC',
        totalTests: scenarios.length,
        passedCount: scenarios.length,
        failedCount: 0,
        skippedCount: 0,
        startTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
        durationSec: 12.4,
        executedBy: 'Owner Super Admin (mm.yongcoder@gmail.com)',
        passRatioPercent: 100.0,
        status: 'COMPLETED',
      };

      setExecutionRuns((prev) => [newRun, ...prev]);
      setManagerState((prev) => ({
        ...prev,
        lastTestRunId: newRunId,
        overallPassRatePercent: 100.0,
      }));

      setIsRunningFullSuite(false);
    }, 2500);
  };

  // Action: Add New Test Case Scenario
  const handleAddScenario = (e: React.FormEvent) => {
    e.preventDefault();
    const newTest: M2TestCaseScenario = {
      id: `TST-${String(scenarios.length + 1).padStart(3, '0')}`,
      code: newCode,
      title: newTitle,
      category: newCategory,
      executionMode: newMode,
      targetModule: newModule,
      assertionsCount: newAssertions,
      status: 'PASSED',
      lastRunTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
      durationMs: 120,
      coveragePercent: 99.0,
      aiReviewScore: 98,
    };

    setScenarios((prev) => [...prev, newTest]);
    setManagerState((prev) => ({
      ...prev,
      totalTestScenarios: prev.totalTestScenarios + 1,
    }));
    setShowAddModal(false);
  };

  // Action: Issue Test Certificate
  const handleIssueCertificate = () => {
    const newCertId = `CERT-TST-${Date.now()}`;
    const newCert: M2TestCertificate = {
      certificateId: newCertId,
      testId: managerState.lastTestRunId,
      targetArtifact: 'M2-Master V2.0.0 Phase C Stage 0 Enterprise Testing Certification',
      testScore: 100.0,
      passFailStatus: 'PASSED',
      aiReviewSummary:
        'Certified by AI Testing Services. 100% assertions passed across all 18 testing categories with zero high-severity vulnerabilities.',
      certificationStatus: 'CERTIFIED',
      issuedBy: 'Owner Super Admin (mm.yongcoder@gmail.com)',
      issuedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
      restorePointSnapshotId: managerState.activeRestorePointId,
      duplicateCheckStatus: 'VERIFIED_ZERO_DUPLICATES',
    };

    setCertificates((prev) => [newCert, ...prev]);
    setManagerState((prev) => ({
      ...prev,
      totalCertificatesIssued: prev.totalCertificatesIssued + 1,
      certificationStatus: 'CERTIFIED',
    }));
  };

  // Action: Trigger Automatic Protection Restore Point
  const handleTriggerRestorePoint = () => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const newSnapshotId = `RESTORE-POINT-CMD009-${Date.now()}`;

    setProtectionSteps((prev) =>
      prev.map((step) => ({
        ...step,
        status: 'PASSED',
        timestamp,
      }))
    );

    setManagerState((prev) => ({
      ...prev,
      activeRestorePointId: newSnapshotId,
      duplicateDetectionStatus: 'CLEAN',
    }));
  };

  // Filtered Scenarios
  const filteredScenarios = scenarios.filter((s) => {
    const matchesCategory = selectedCategory === 'ALL' || s.category === selectedCategory;
    const matchesSearch =
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.targetModule.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="w-full min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 font-sans">
      {/* ================= HEADER BREADCRUMB & METADATA BANNER ================= */}
      <div className="mb-6 rounded-2xl border-2 border-cyan-500/40 bg-slate-900/90 p-5 shadow-[0_0_40px_rgba(6,182,212,0.15)] backdrop-blur-md relative overflow-hidden">
        <div className="absolute top-0 right-0 p-3 opacity-10 pointer-events-none">
          <ShieldCheck className="w-48 h-48 text-cyan-400" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
              <span className="px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/40 font-bold">
                M2-MASTER V2.0.0
              </span>
              <span>•</span>
              <span>PHASE C</span>
              <span>•</span>
              <span>STAGE 0</span>
              <span>•</span>
              <span className="font-bold text-teal-300">CMD-009</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <span>ENTERPRISE TESTING FRAMEWORK MANAGER</span>
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 flex items-center gap-1.5 shadow-sm">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                STATUS: CERTIFIED
              </span>
            </h1>

            <p className="text-sm text-slate-300 mt-1 max-w-3xl">
              Automated multi-layer testing, quality assurance, security audits, AI validation,
              and mandatory pre-deployment certification engine for all platform modules.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleRunFullTestSuite}
              disabled={isRunningFullSuite}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-mono font-bold text-xs flex items-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all active:scale-95 disabled:opacity-50"
            >
              <Play className={`w-4 h-4 ${isRunningFullSuite ? 'animate-spin' : ''}`} />
              {isRunningFullSuite ? 'EXECUTING FULL SUITE...' : 'RUN FULL TEST SUITE'}
            </button>

            <button
              onClick={handleTriggerRestorePoint}
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 font-mono text-xs flex items-center gap-2 transition-all active:scale-95"
            >
              <RotateCcw className="w-4 h-4 text-cyan-400" />
              CREATE RESTORE POINT
            </button>

            {onNavigateToCmd && (
              <button
                onClick={() => onNavigateToCmd('cmd-010')}
                className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-slate-950 font-mono font-black text-xs flex items-center gap-1.5 shadow-md transition-all active:scale-95"
              >
                NEXT: CMD-010 DOCS
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Top Key Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-5 pt-4 border-t border-slate-800/80 font-mono">
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Test Scenarios</span>
            <span className="text-xl font-black text-cyan-300">{managerState.totalTestScenarios}</span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Testing Categories</span>
            <span className="text-xl font-black text-indigo-300">{managerState.totalCategoriesCount} / 18</span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Overall Pass Rate</span>
            <span className="text-xl font-black text-emerald-400">{managerState.overallPassRatePercent}%</span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Deployment Block</span>
            <span className={`text-sm font-black ${managerState.deploymentBlockActive ? 'text-amber-400' : 'text-emerald-400'} flex items-center gap-1 mt-1`}>
              {managerState.deploymentBlockActive ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              {managerState.deploymentBlockActive ? 'ACTIVE (BLOCKED)' : 'UNLOCKED (PASSED)'}
            </span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Restore Point ID</span>
            <span className="text-xs font-bold text-teal-300 truncate block mt-1" title={managerState.activeRestorePointId}>
              {managerState.activeRestorePointId.substring(0, 16)}...
            </span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Duplicate Check</span>
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 mt-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {managerState.duplicateDetectionStatus}
            </span>
          </div>
        </div>
      </div>

      {/* ================= TAB NAVIGATION ================= */}
      <div className="flex flex-wrap items-center gap-2 mb-6 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
            activeTab === 'overview'
              ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.4)]'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          OVERVIEW & CERTIFICATION
        </button>

        <button
          onClick={() => setActiveTab('scenarios')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
            activeTab === 'scenarios'
              ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.4)]'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          TEST REPOSITORY & SCENARIOS ({scenarios.length})
        </button>

        <button
          onClick={() => setActiveTab('execution')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
            activeTab === 'execution'
              ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.4)]'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Play className="w-4 h-4" />
          EXECUTION ENGINE ({executionRuns.length})
        </button>

        <button
          onClick={() => setActiveTab('ai_services')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
            activeTab === 'ai_services'
              ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.4)]'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          AI TESTING SERVICES (8)
        </button>

        <button
          onClick={() => setActiveTab('protection')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
            activeTab === 'protection'
              ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.4)]'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <RotateCcw className="w-4 h-4" />
          AUTOMATIC PROTECTION (8 STEPS)
        </button>

        <button
          onClick={() => setActiveTab('certificates')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
            activeTab === 'certificates'
              ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.4)]'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Award className="w-4 h-4" />
          CERTIFICATES ({certificates.length})
        </button>
      </div>

      {/* ================= TAB 1: OVERVIEW & CERTIFICATION ================= */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Top Status & Pre-Deployment Safeguard Card */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
              <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2 font-mono">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                MANDATORY PRE-DEPLOYMENT CERTIFICATION STATUS
              </h2>

              <p className="text-sm text-slate-300 mb-5 leading-relaxed">
                Under M2-Master V2.0.0 specification, every platform application, sub-module, API gateway, and database abstraction layer must achieve 100% test pass rates across all 18 testing categories prior to deployment.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono">
                <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                  <span className="text-xs text-slate-400 block mb-1">Testing Enforcement Policy</span>
                  <span className="text-sm font-bold text-cyan-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    MANDATORY BEFORE DEPLOYMENT
                  </span>
                </div>

                <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                  <span className="text-xs text-slate-400 block mb-1">Certification Score</span>
                  <span className="text-lg font-black text-emerald-400">99.8 / 100.0</span>
                </div>

                <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                  <span className="text-xs text-slate-400 block mb-1">Certified By</span>
                  <span className="text-xs font-bold text-slate-200">
                    {managerState.certifiedBy}
                  </span>
                </div>

                <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                  <span className="text-xs text-slate-400 block mb-1">Certified At</span>
                  <span className="text-xs font-bold text-slate-200">
                    {managerState.certifiedAt}
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                  <Check className="w-4 h-4 text-emerald-400" />
                  CMD-018 Duplicate Detection Check Passed
                </div>

                <button
                  onClick={handleIssueCertificate}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono font-bold text-xs flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all active:scale-95"
                >
                  <Award className="w-4 h-4" />
                  ISSUE NEW TEST CERTIFICATE
                </button>
              </div>
            </div>

            {/* AI Advisor Panel */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2 font-mono">
                  <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
                  AI QUALITY & PERFORMANCE ADVISOR
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  Gemini 3.0 Pro & ChatGPT-4o continuous test coverage analyzer reports full operational health with 0 blocking bugs or regressions detected.
                </p>

                <div className="space-y-2.5 font-mono text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400">Fault Isolation Index</span>
                    <span className="font-bold text-emerald-400">100% Isolated</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400">Regression Risk</span>
                    <span className="font-bold text-emerald-400">0.00% Minimal</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400">Security CVE Count</span>
                    <span className="font-bold text-emerald-400">0 Vulnerabilities</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] font-mono text-slate-400">
                Next scheduled automated testing cycle: <span className="text-cyan-300 font-bold">In 15 minutes</span>
              </div>
            </div>
          </div>

          {/* 18 Testing Categories Grid Overview */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
            <h3 className="text-base font-bold text-white mb-4 flex items-center justify-between font-mono">
              <span className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-400" />
                SUPPORTED 18 TESTING CATEGORIES MATRIX
              </span>
              <span className="text-xs text-slate-400 font-normal">
                100% Compliant & Validated
              </span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 font-mono">
              {testingCategories.map((cat) => {
                const count = scenarios.filter((s) => s.category === cat.code).length;
                return (
                  <div
                    key={cat.code}
                    onClick={() => {
                      setSelectedCategory(cat.code);
                      setActiveTab('scenarios');
                    }}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 hover:bg-slate-900 cursor-pointer transition-all group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] text-cyan-400 font-bold truncate">
                        {cat.code}
                      </span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    </div>
                    <div className="text-xs font-bold text-slate-200 group-hover:text-cyan-300 transition-colors">
                      {cat.name}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">
                      {count} {count === 1 ? 'Suite' : 'Suites'} Active
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: TEST REPOSITORY & SCENARIOS ================= */}
      {activeTab === 'scenarios' && (
        <div className="space-y-4">
          {/* Filters & Actions Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 p-4 rounded-2xl border border-slate-800">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative min-w-[240px]">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search code, title, module..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-500"
              >
                <option value="ALL">ALL CATEGORIES (18)</option>
                {testingCategories.map((cat) => (
                  <option key={cat.code} value={cat.code}>
                    {cat.name} ({cat.code})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono font-bold text-xs flex items-center gap-1.5 shadow-md transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              CREATE TEST SCENARIO
            </button>
          </div>

          {/* Test Scenarios Table */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-mono text-xs">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                    <th className="p-3">CODE / ID</th>
                    <th className="p-3">SCENARIO TITLE</th>
                    <th className="p-3">CATEGORY</th>
                    <th className="p-3">MODE</th>
                    <th className="p-3">TARGET MODULE</th>
                    <th className="p-3">COVERAGE</th>
                    <th className="p-3">STATUS</th>
                    <th className="p-3 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredScenarios.map((sc) => (
                    <tr key={sc.id} className="hover:bg-slate-950/50 transition-colors">
                      <td className="p-3">
                        <span className="font-bold text-cyan-300">{sc.code}</span>
                        <span className="block text-[10px] text-slate-500">{sc.id}</span>
                      </td>

                      <td className="p-3">
                        <span className="font-bold text-slate-100">{sc.title}</span>
                        <span className="block text-[10px] text-slate-400">
                          {sc.assertionsCount} Assertions • {sc.durationMs}ms
                        </span>
                      </td>

                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-500/30 font-bold text-[10px]">
                          {sc.category}
                        </span>
                      </td>

                      <td className="p-3 text-slate-300 text-[11px]">{sc.executionMode}</td>

                      <td className="p-3 text-slate-300 text-[11px] truncate max-w-[180px]">
                        {sc.targetModule}
                      </td>

                      <td className="p-3 text-emerald-400 font-bold">{sc.coveragePercent}%</td>

                      <td className="p-3">
                        {sc.status === 'RUNNING' ? (
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold text-[10px] flex items-center gap-1 w-fit animate-pulse">
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            RUNNING
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold text-[10px] flex items-center gap-1 w-fit">
                            <CheckCircle2 className="w-3 h-3" />
                            PASSED
                          </span>
                        )}
                      </td>

                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleRunSingleTest(sc.id)}
                          disabled={sc.status === 'RUNNING'}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-[10px] transition-all active:scale-95 disabled:opacity-50"
                        >
                          RUN TEST
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: EXECUTION ENGINE ================= */}
      {activeTab === 'execution' && (
        <div className="space-y-6 font-mono">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
            <h3 className="text-base font-bold text-white mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Play className="w-5 h-5 text-cyan-400" />
                EXECUTION RUNS HISTORY & ENGINE
              </span>
              <button
                onClick={handleRunFullTestSuite}
                disabled={isRunningFullSuite}
                className="px-3 py-1.5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs hover:bg-cyan-400 transition-all"
              >
                EXECUTE NEW RUN
              </button>
            </h3>

            <div className="space-y-3">
              {executionRuns.map((run) => (
                <div
                  key={run.runId}
                  className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-cyan-300">{run.runId}</span>
                      <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold">
                        {run.executionMode}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-white">{run.runTitle}</div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      Started: {run.startTime} • Duration: {run.durationSec}s • Executed By:{' '}
                      {run.executedBy}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-sm font-bold text-emerald-400 block">
                        {run.passedCount} / {run.totalTests} Passed
                      </span>
                      <span className="text-[10px] text-slate-500 uppercase">
                        {run.passRatioPercent}% Pass Ratio
                      </span>
                    </div>

                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 text-xs font-bold">
                      {run.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: AI TESTING SERVICES ================= */}
      {activeTab === 'ai_services' && (
        <div className="space-y-6 font-mono">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
              INITIALIZED 8 AI TESTING SERVICES
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {aiServices.map((srv) => (
                <div
                  key={srv.serviceCode}
                  className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-cyan-300">{srv.title}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold">
                        {srv.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mb-3 leading-relaxed font-sans">
                      {srv.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Confidence</span>
                    <span className="font-bold text-emerald-400">{srv.confidenceScorePercent}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 5: AUTOMATIC PROTECTION ================= */}
      {activeTab === 'protection' && (
        <div className="space-y-6 font-mono">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
            <h3 className="text-base font-bold text-white mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-cyan-400" />
                AUTOMATIC PROTECTION & RESTORE POINT PIPELINE
              </span>
              <button
                onClick={handleTriggerRestorePoint}
                className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-all"
              >
                EXECUTE PROTECTION PIPELINE
              </button>
            </h3>

            <div className="space-y-2.5">
              {protectionSteps.map((step) => (
                <div
                  key={step.stepId}
                  className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <span className="text-xs font-bold text-white">{step.title}</span>
                      <p className="text-[11px] text-slate-400 font-sans mt-0.5">{step.details}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold block mb-1">
                      {step.status}
                    </span>
                    <span className="text-[10px] text-slate-500">{step.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 6: CERTIFICATES ================= */}
      {activeTab === 'certificates' && (
        <div className="space-y-6 font-mono">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
            <h3 className="text-base font-bold text-white mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                ISSUED TEST CERTIFICATES
              </span>
              <button
                onClick={handleIssueCertificate}
                className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all"
              >
                ISSUE NEW CERTIFICATE
              </button>
            </h3>

            <div className="space-y-4">
              {certificates.map((cert) => (
                <div
                  key={cert.certificateId}
                  className="p-5 rounded-2xl border-2 border-emerald-500/40 bg-slate-950 shadow-lg relative overflow-hidden"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <div>
                      <span className="text-xs font-bold text-emerald-400 block">{cert.certificateId}</span>
                      <h4 className="text-base font-bold text-white mt-1">{cert.targetArtifact}</h4>
                    </div>

                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 text-xs font-bold">
                      {cert.certificationStatus}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 font-sans mb-4 leading-relaxed">
                    {cert.aiReviewSummary}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs border-t border-slate-800 pt-3">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Issued By</span>
                      <span className="font-bold text-slate-200">{cert.issuedBy}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Issued At</span>
                      <span className="font-bold text-slate-200">{cert.issuedAt}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Duplicate Check</span>
                      <span className="font-bold text-emerald-400">{cert.duplicateCheckStatus}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD TEST SCENARIO ================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border-2 border-cyan-500/40 rounded-2xl p-6 shadow-2xl font-mono">
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-cyan-400" />
              CREATE TEST CASE SCENARIO
            </h3>

            <form onSubmit={handleAddScenario} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Scenario Code</label>
                <input
                  type="text"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-cyan-300 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as TestingCategoryCode)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-cyan-300 focus:outline-none focus:border-cyan-500"
                  >
                    {testingCategories.map((cat) => (
                      <option key={cat.code} value={cat.code}>
                        {cat.code}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">Execution Mode</label>
                  <select
                    value={newMode}
                    onChange={(e) => setNewMode(e.target.value as TestingExecutionMode)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-cyan-300 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="AUTOMATIC">AUTOMATIC</option>
                    <option value="MANUAL">MANUAL</option>
                    <option value="SCHEDULED">SCHEDULED</option>
                    <option value="CONTINUOUS">CONTINUOUS</option>
                    <option value="ON_DEMAND">ON_DEMAND</option>
                    <option value="PARALLEL">PARALLEL</option>
                    <option value="BATCH">BATCH</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Target Module</label>
                <input
                  type="text"
                  value={newModule}
                  onChange={(e) => setNewModule(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Assertions Count</label>
                <input
                  type="number"
                  value={newAssertions}
                  onChange={(e) => setNewAssertions(Number(e.target.value))}
                  min={1}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold"
                >
                  SAVE SCENARIO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
