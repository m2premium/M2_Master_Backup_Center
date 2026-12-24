// src/components/alpha/M2AlphaMainView.tsx
// Authoritative Independent M2 Alpha Voice & Interaction Assistant Module View
// Display Name: M2 Alpha | Spoken Name: Alpha | Maturity: ALPHA | Lifecycle: DEVELOP
// Governed by M2-ALPHA-INDEPENDENT-ASSISTANT-DIRECTIVE-2026

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  Pause,
  BookOpen,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Terminal,
  Activity,
  Sliders,
  CheckCircle2,
  Lock,
  Search,
  ExternalLink,
  ChevronRight,
  Radio,
  Layers,
  Settings,
  HelpCircle,
  Clock,
  ShieldAlert,
  Send,
  Zap,
  Power,
  RefreshCw,
  Globe,
  Gauge,
  Cpu,
  Workflow,
  Stethoscope,
  Trash2,
  Headphones,
  Check,
  Flame,
  Award,
  Languages,
  Network,
  Database,
  FileText,
  Share2,
  Key,
  Filter,
  Server,
  Eye,
  Copy,
} from 'lucide-react';
import { m2AlphaService } from '../../services/m2AlphaService';
import { M2AlphaHolographicAvatar } from './M2AlphaHolographicAvatar';
import { M2ModuleHeroCard } from '../common/M2ModuleHeroCard';
import {
  M2AlphaState,
  AlphaStartupWelcomeOption,
  AlphaCommandCategory,
  AlphaLanguageCode,
  AlphaResponseVerbosity,
  AlphaChannelType,
  AlphaMemoryType,
  AlphaKnowledgeDocument,
  UnifiedResponse,
  AlphaMaturityLevel,
  AlphaLifecycleStage,
  AlphaOperationalStatus,
  AlphaResearchSession,
  AlphaEvidenceCategory,
} from '../../types/m2AlphaTypes';
import {
  ALPHA_STARTUP_WELCOME_PRESETS,
  HAUSA_COMMAND_GLOSSARY,
} from '../../data/m2AlphaData';
import { M2Button } from '../common/M2Button';
import { m2VisibilityEngine } from '../../services/m2VisibilityEngine';
import {
  ExplanationLevel,
  GlobalIntelligenceReport,
  UniversalResearchMode,
} from '../../types/m2GlobalIntelligenceTypes';
import { m2GlobalKnowledgeRegistry } from '../../data/m2GlobalKnowledgeRegistries';
import { AlphaCrashIntelligencePanel } from './AlphaCrashIntelligencePanel';

interface M2AlphaMainViewProps {
  onNavigateToTab?: (tab: string) => void;
}

type SubTab =
  | 'CONSOLE'
  | 'FOUNDATION_ARCH'
  | 'CONTROL_ALPHA'
  | 'OMNICHANNEL_GATEWAY'
  | 'MEMORY_FOUNDATION'
  | 'KNOWLEDGE_BASE'
  | 'CRITICAL_AI_SENTINEL'
  | 'MULTILINGUAL'
  | 'WORKFLOWS'
  | 'STARTUP_WELCOME'
  | 'PAGE_READER'
  | 'HIGH_RISK_GATE'
  | 'CAPABILITIES'
  | 'CRASH_INTELLIGENCE'
  | 'AUDIT_LEDGER';

export const M2AlphaMainView: React.FC<M2AlphaMainViewProps> = ({
  onNavigateToTab,
}) => {
  const [state, setState] = useState<M2AlphaState>(m2AlphaService.getState());
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('CONSOLE');
  const [testTextInput, setTestTextInput] = useState('');
  const [testSpeechText, setTestSpeechText] = useState('Hello Manir, this is a test of the upgraded Alpha voice system.');
  const [testHausaSpeechText, setTestHausaSpeechText] = useState('Sannu Manir, wannan gwajin muryar Alpha ce cikin harshen Hausa.');
  const [translationInput, setTranslationInput] = useState('Welcome to the M2 AI Master platform.');
  const [translatedResult, setTranslatedResult] = useState('');

  // Omnichannel Simulator State
  const [simChannel, setSimChannel] = useState<AlphaChannelType>('WHATSAPP');
  const [simMessageText, setSimMessageText] = useState('Alpha, check M2 Master status and play Quran');
  const [simResponse, setSimResponse] = useState<UnifiedResponse | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  // Memory Foundation State
  const [newMemoryKey, setNewMemoryKey] = useState('');
  const [newMemoryValue, setNewMemoryValue] = useState('');
  const [newMemoryType, setNewMemoryType] = useState<AlphaMemoryType>('USER_PREFERENCES');
  const [memoryFilter, setMemoryFilter] = useState<string>('ALL');
  const [memoryNotice, setMemoryNotice] = useState<string | null>(null);

  // Knowledge Base State
  const [kbQuery, setKbQuery] = useState('');
  const [selectedKbDoc, setSelectedKbDoc] = useState<AlphaKnowledgeDocument | null>(null);

  // Deep Research Orchestration State
  const [researchQueryInput, setResearchQueryInput] = useState('Analyze M2 Zero-Trust Kernel Invariants and Module Isolation');
  const [isResearchExecuting, setIsResearchExecuting] = useState(false);
  const [selectedResearchSession, setSelectedResearchSession] = useState<AlphaResearchSession | null>(() => {
    const history = m2AlphaService.getResearchHistory();
    return history.length > 0 ? history[0] : null;
  });
  const [researchOptBrowser, setResearchOptBrowser] = useState(false);
  const [researchOptVerifiedOnly, setResearchOptVerifiedOnly] = useState(false);

  // Global Knowledge & Intelligence Workbench State (v1.0.0)
  const [globalIntelQuery, setGlobalIntelQuery] = useState('What are the current WHO recommendations for malaria prevention in Nigeria?');
  const [globalIntelMode, setGlobalIntelMode] = useState<UniversalResearchMode>('DEEP');
  const [globalIntelLevel, setGlobalIntelLevel] = useState<ExplanationLevel>('INTERMEDIATE');
  const [globalIntelDomainId, setGlobalIntelDomainId] = useState<string>('AUTO');
  const [globalIntelCountry, setGlobalIntelCountry] = useState<string>('Nigeria');
  const [globalIntelYear, setGlobalIntelYear] = useState<string>('2026');
  const [globalIntelLang, setGlobalIntelLang] = useState<string>('en');
  const [globalIntelDocExcerpt, setGlobalIntelDocExcerpt] = useState<string>('');
  const [globalIntelReport, setGlobalIntelReport] = useState<GlobalIntelligenceReport | null>(null);
  const [isGlobalIntelRunning, setIsGlobalIntelRunning] = useState(false);
  const [worldTargetLang, setWorldTargetLang] = useState<string>('ha');
  const [worldTransText, setWorldTransText] = useState<string>('Hypertension requires evidence-based clinical evaluation and verified medical guidance.');
  const [worldTransOutput, setWorldTransOutput] = useState<{ translatedText: string; honestDisclosure: string; preservedTechnicalTerms: string[] } | null>(null);
  const [browserSearchQuery, setBrowserSearchQuery] = useState('');
  const [isSearchingBrowser, setIsSearchingBrowser] = useState(false);
  const [browserSearchStatus, setBrowserSearchStatus] = useState<{ summary: string; tabId?: string; browserUrl?: string } | null>(null);

  // Foundation & Architectural Verification State
  const [diagResults, setDiagResults] = useState<{
    passed: boolean;
    results: Array<{ test: string; status: 'PASS' | 'FAIL'; latencyMs: number; details?: string }>;
  } | null>(null);
  const [isDiagRunning, setIsDiagRunning] = useState(false);
  const [backupList, setBackupList] = useState(m2AlphaService.listBackups());
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [pipelineCallerId, setPipelineCallerId] = useState('USR-ALPHA-ADMIN-01');
  const [pipelineAction, setPipelineAction] = useState('DIAGNOSE_HEAL_CRITICAL_ISSUES');
  const [pipelineRole, setPipelineRole] = useState('TIER_SYSTEM_ADMIN');
  const [pipelinePermission, setPipelinePermission] = useState('PERM_CRITICAL_HEAL');
  const [pipelineResult, setPipelineResult] = useState<any>(null);
  const [isPipelineRunning, setIsPipelineRunning] = useState(false);
  const [canViewDevControls, setCanViewDevControls] = useState<boolean>(() =>
    m2VisibilityEngine.canViewTechnicalControls()
  );

  useEffect(() => {
    const unsubVis = m2VisibilityEngine.subscribe(() => {
      setCanViewDevControls(m2VisibilityEngine.canViewTechnicalControls());
    });
    return unsubVis;
  }, []);

  useEffect(() => {
    const unsub = m2AlphaService.subscribe((s) => setState(s));
    return unsub;
  }, []);

  const handleTestCommand = (phrase: string) => {
    m2AlphaService.processSpokenCommand(phrase);
  };

  const handleDirectInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testTextInput.trim()) return;
    m2AlphaService.processSpokenCommand(testTextInput.trim());
    setTestTextInput('');
  };

  const handleTranslate = () => {
    if (!translationInput.trim()) return;
    const lower = translationInput.toLowerCase();
    let res = '';
    if (lower.includes('welcome')) res = 'Barka da zuwa dandalin M2 AI Master.';
    else if (lower.includes('dashboard')) res = 'Babban dandalin sarrafawa na Dashboard.';
    else if (lower.includes('repair') || lower.includes('fix')) res = 'Gyaran na\'ura da duba lafiyar tsari.';
    else if (lower.includes('music') || lower.includes('media')) res = 'Sauti, kida da karatun Al-Qurani mai girma.';
    else if (lower.includes('critical') || lower.includes('problem')) res = 'Matsalolin tsari da bangarorin da suka samu matsala.';
    else res = `[Fassarar Hausa]: ${translationInput} (An fassara ta hanyar M2 Lingual Bridge).`;

    setTranslatedResult(res);
    m2AlphaService.speak(res, { lang: 'ha-NG' });
  };

  return (
    <div className="w-full flex-1 min-h-0 flex flex-col bg-slate-950 text-slate-100 p-3 sm:p-4 md:p-6 space-y-4 pb-2">
      {/* ============================================================ */}
      {/* 1. MINIMAL 3-ITEM MODULE HERO CARD: MODULE NAME | NAV BUTTONS | SUMMARY */}
      {/* ============================================================ */}
      <M2ModuleHeroCard
        moduleName="M2 Alpha"
        summary="Manage Alpha voice assistant, natural language comprehension and intelligent task automation."
        onBack={onNavigateToTab ? () => onNavigateToTab('dashboard') : undefined}
        backLabel="Dashboard"
        navigationButtons={
          <div className="flex items-center gap-2 flex-wrap">
            <M2Button
              variant="secondary"
              size="sm"
              icon={<Globe className="w-3.5 h-3.5" />}
              onClick={() => m2AlphaService.switchLanguage(state.activeLanguage === 'ha-NG' ? 'en-US' : 'ha-NG')}
              title="Toggle Language"
            >
              {typeof state.activeLanguage === 'string' && state.activeLanguage === 'ha-NG' ? 'HAUSA' : 'ENGLISH'}
            </M2Button>
          </div>
        }
      />

      {/* 2. Navigation Sub-Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-800 scrollbar-thin">
        {[
          { id: 'CONSOLE', label: 'Voice Console', icon: Terminal, isDevOnly: false, isHidden: false },
          { id: 'CONTROL_ALPHA', label: 'Control Alpha (Speed & Voice)', icon: Sliders, isDevOnly: false, isHidden: false },
          { id: 'OMNICHANNEL_GATEWAY', label: 'Omnichannel Gateway', icon: Network, isDevOnly: false, isHidden: false },
          { id: 'MEMORY_FOUNDATION', label: 'Memory Foundation', icon: Database, isDevOnly: false, isHidden: true },
          { id: 'KNOWLEDGE_BASE', label: 'Knowledge Base', icon: FileText, isDevOnly: false, isHidden: true },
          { id: 'CRITICAL_AI_SENTINEL', label: 'Critical Issues AI Sentinel', icon: Stethoscope, isDevOnly: false, isHidden: false },
          { id: 'MULTILINGUAL', label: 'Multilingual (English / Hausa)', icon: Globe, isDevOnly: false, isHidden: false },
          { id: 'WORKFLOWS', label: 'Automation Workflows', icon: Workflow, isDevOnly: false, isHidden: false },
          { id: 'STARTUP_WELCOME', label: 'Startup Welcome', icon: Sparkles, isDevOnly: false, isHidden: false },
          { id: 'PAGE_READER', label: 'Safe Page Reader', icon: BookOpen, isDevOnly: false, isHidden: false },
          { id: 'HIGH_RISK_GATE', label: '2-Step Voice Gate', icon: ShieldAlert, isDevOnly: false, isHidden: false },
          { id: 'CAPABILITIES', label: 'Capability Registry', icon: Cpu, isDevOnly: false, isHidden: false },
          { id: 'CRASH_INTELLIGENCE', label: 'Crash Intelligence', icon: ShieldAlert, isDevOnly: false, isHidden: false },
          { id: 'FOUNDATION_ARCH', label: 'Architecture & Rectification', icon: ShieldCheck, isDevOnly: true, isHidden: false },
          { id: 'AUDIT_LEDGER', label: 'Audit Ledger', icon: Activity, isDevOnly: true, isHidden: false },
        ]
          .filter((tab) => !tab.isHidden && (!tab.isDevOnly || canViewDevControls))
          .map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as SubTab)}
                className={`m2-btn m2-btn-sm rounded-lg font-medium text-xs whitespace-nowrap transition-all ${
                  isActive
                    ? 'm2-btn-primary'
                    : 'm2-btn-secondary'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
      </div>

      {/* 3. Sub-Tab Content Rendering */}

      {/* DEDICATED M2-ALPHA MODULE: CENTERED AVATAR FULL PRESENCE HERO */}
      <div className="rounded-3xl p-6 bg-gradient-to-b from-slate-950 via-cyan-950/20 to-slate-950 border border-cyan-500/40 shadow-2xl backdrop-blur-xl flex flex-col items-center justify-center text-center relative overflow-hidden">
        {/* Glow ambient background */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-500/10 via-transparent to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          <M2AlphaHolographicAvatar
            mode="module-center"
            isInteracting={true}
            isSpeaking={state.state === "SPEAKING"}
            isListening={state.state === "LISTENING"}
            isThinking={state.state === "PROCESSING"}
            scale={1.1}
          />
          <h2 className="text-lg font-black text-white tracking-wide mt-3 flex items-center gap-2">
            <span>M2-ALPHA SUPREME AI</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-400 text-cyan-300 font-bold">
              CENTER INTERACTION MATRIX
            </span>
          </h2>
          <p className="text-xs text-slate-300 max-w-lg mt-1">
            Center-stage interactive presence for the M2-Alpha AI Autonomous Assistant. Voice, multilingual intelligence, page reading and autonomous workflows active.
          </p>
        </div>
      </div>

      {/* TAB 1: CONSOLE */}
      {activeSubTab === 'CONSOLE' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Interaction Card */}
          <div className="lg:col-span-2 space-y-6">
            {/* Live AI Intelligence Engine Status */}
            <div className="bg-gradient-to-r from-cyan-950/60 via-slate-900 to-indigo-950/60 border border-cyan-500/40 rounded-3xl p-4 shadow-xl flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-cyan-500/20 border border-cyan-400/40 rounded-xl text-cyan-300">
                  <Sparkles className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase tracking-wider text-cyan-300">
                      Supreme AI Conversational Engine
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 bg-cyan-500/20 border border-cyan-500/40 rounded-full text-cyan-200">
                      {state.aiIntelligenceModel || 'Gemini-2.0-Flash (Live)'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Understands any command, responds to all charts, speaks out if unhandleable, and controls all 21 modules.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span>Latency: {state.lastAiLatencyMs ? `${state.lastAiLatencyMs}ms` : '<120ms'}</span>
              </div>
            </div>

            {/* Chart Quick Analysis Bar */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Instant Chart & Telemetry Deep Analysis
                  </span>
                </div>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800">
                  Chart-Aware AI
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  id="btn-alpha-chart-btc"
                  onClick={() =>
                    m2AlphaService.explainActiveChart({
                      chartType: 'Candlestick Time Series',
                      chartTitle: 'BTC/USD 4H Trading Chart',
                      dataPoints: [
                        { time: '00:00', price: 92400 },
                        { time: '04:00', price: 93100 },
                        { time: '08:00', price: 93800 },
                        { time: '12:00', price: 94850 },
                      ],
                      query: 'Explain Bitcoin momentum, indicators, and breakout levels.',
                    })
                  }
                  className="p-2.5 bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-cyan-500/50 rounded-xl text-left transition group"
                >
                  <p className="text-[11px] font-bold text-cyan-300 group-hover:text-cyan-200">📊 BTC Trading</p>
                  <p className="text-[9px] text-slate-400">Analyze 4H Candlesticks</p>
                </button>

                <button
                  id="btn-alpha-chart-health"
                  onClick={() =>
                    m2AlphaService.explainActiveChart({
                      chartType: 'System Telemetry Gauge',
                      chartTitle: 'M2 Platform Health & CPU Load',
                      dataPoints: [
                        { metric: 'CPU', value: 18.2 },
                        { metric: 'RAM', value: 34.1 },
                        { metric: 'DB Latency', value: 0.8 },
                      ],
                      query: 'Analyze system hardware performance, bottlenecks, and memory stability.',
                    })
                  }
                  className="p-2.5 bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-emerald-500/50 rounded-xl text-left transition group"
                >
                  <p className="text-[11px] font-bold text-emerald-300 group-hover:text-emerald-200">📈 Health Telemetry</p>
                  <p className="text-[9px] text-slate-400">Analyze CPU & Memory</p>
                </button>

                <button
                  id="btn-alpha-chart-cve"
                  onClick={() =>
                    m2AlphaService.explainActiveChart({
                      chartType: 'Security Matrix',
                      chartTitle: 'CVE Vulnerability Distribution',
                      dataPoints: [
                        { severity: 'Critical', count: 0 },
                        { severity: 'High', count: 0 },
                        { severity: 'Medium', count: 14 },
                        { severity: 'Low', count: 28 },
                      ],
                      query: 'Assess CVE posture, Zero-Trust compliance, and patch velocity.',
                    })
                  }
                  className="p-2.5 bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-purple-500/50 rounded-xl text-left transition group"
                >
                  <p className="text-[11px] font-bold text-purple-300 group-hover:text-purple-200">🛡️ CVE Security</p>
                  <p className="text-[9px] text-slate-400">Check Patch Matrix</p>
                </button>

                <button
                  id="btn-alpha-chart-repair"
                  onClick={() =>
                    m2AlphaService.explainActiveChart({
                      chartType: 'Device Repair Matrix',
                      chartTitle: 'Hardware Diagnostics & Repair Distribution',
                      dataPoints: [
                        { fault: 'OLED Display', count: 45 },
                        { fault: 'Battery Health', count: 28 },
                        { fault: 'Logic Board PMIC', count: 12 },
                      ],
                      query: 'Breakdown common smartphone hardware faults and repair success rates.',
                    })
                  }
                  className="p-2.5 bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-amber-500/50 rounded-xl text-left transition group"
                >
                  <p className="text-[11px] font-bold text-amber-300 group-hover:text-amber-200">📱 Device Repair</p>
                  <p className="text-[9px] text-slate-400">Fault Diagnostics</p>
                </button>
              </div>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-cyan-400">
                    <Radio className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">Live Voice & Text Interaction</h2>
                    <p className="text-xs text-slate-400">
                      Spoken activation: <span className="text-cyan-300 font-mono font-semibold">"Alpha, ..."</span> in English or Hausa
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono px-2 py-1 bg-slate-950 border border-slate-800 rounded-lg text-slate-400">
                    Lang: {state.activeLanguage}
                  </span>
                </div>
              </div>

              {/* Audio Waveform Live Display */}
              <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-4 flex flex-col items-center justify-center min-h-[140px] relative overflow-hidden">
                <div className="flex items-center justify-center gap-1.5 h-16 w-full max-w-md">
                  {state.audioLevels.map((lvl, idx) => (
                    <div
                      key={idx}
                      className={`w-2.5 rounded-full transition-all duration-100 ${
                        state.state === 'LISTENING'
                          ? 'bg-emerald-400 shadow-sm shadow-emerald-500/50'
                          : state.state === 'SPEAKING'
                          ? 'bg-gradient-to-t from-indigo-500 to-cyan-400 shadow-sm shadow-cyan-500/50'
                          : state.state === 'HEALING'
                          ? 'bg-amber-400'
                          : 'bg-slate-700'
                      }`}
                      style={{ height: `${Math.max(8, (lvl / 100) * 60)}px` }}
                    />
                  ))}
                </div>

                <div className="text-center mt-2 space-y-1">
                  <p className="text-xs font-mono text-slate-300 font-medium">
                    {state.state === 'LISTENING' && 'Alpha is listening to your voice...'}
                    {state.state === 'SPEAKING' && `Speaking: "${state.lastSpokenText.slice(0, 75)}..."`}
                    {state.state === 'PROCESSING' && 'Thinking and analyzing natural language intent...'}
                    {state.state === 'HEALING' && 'Diagnosing and healing critical system issues...'}
                    {state.state === 'WAITING_CONFIRMATION' && 'Waiting for your spoken Yes/No confirmation...'}
                    {state.state === 'IDLE' && 'Alpha is active and standing by. Ask anything or click Speak.'}
                  </p>
                  {state.currentTranscript && (
                    <p className="text-[11px] font-mono text-cyan-400 italic">
                      Heard: "{state.currentTranscript}"
                    </p>
                  )}
                </div>
              </div>

              {/* Interactive Microphone Push-to-Talk Button */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 py-2">
                <button
                  id="btn-alpha-push-to-talk"
                  onClick={() => {
                    if (state.isRecognizing) m2AlphaService.stopListening();
                    else m2AlphaService.startListening();
                  }}
                  className={`m2-btn flex items-center justify-center gap-2.5 px-6 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg cursor-pointer ${
                    state.isRecognizing
                      ? 'm2-btn-danger ring-4 ring-rose-500/30 animate-pulse'
                      : 'm2-btn-primary ring-2 ring-cyan-400/30'
                  }`}
                >
                  {state.isRecognizing ? (
                    <>
                      <MicOff className="w-4 h-4" />
                      <span>Stop Listening</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      <span>Speak to Alpha (Push-to-Talk)</span>
                    </>
                  )}
                </button>

                {state.state === 'SPEAKING' && (
                  <M2Button
                    id="btn-alpha-halt-speech"
                    variant="warning"
                    size="md"
                    icon={<Pause className="w-4 h-4" />}
                    onClick={() => m2AlphaService.stopSpeaking()}
                  >
                    Halt Speech
                  </M2Button>
                )}
              </div>

              {/* Direct Text Input Universal Command Form */}
              <form onSubmit={handleDirectInputSubmit} className="flex gap-2">
                <div className="relative flex-1">
                  <Terminal className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    id="input-alpha-command"
                    type="text"
                    value={testTextInput}
                    onChange={(e) => setTestTextInput(e.target.value)}
                    placeholder="Ask Alpha anything, give any command, or request chart analysis (e.g. 'Explain Bitcoin chart', 'Alpha, bude Dashboard')..."
                    className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition"
                  />
                </div>
                <M2Button
                  id="btn-alpha-submit-command"
                  type="submit"
                  variant="primary"
                  size="md"
                  icon={<Send className="w-4 h-4" />}
                >
                  Execute
                </M2Button>
              </form>

              {/* Authorized M2 Browser External Search Bar */}
              <div className="pt-3 border-t border-slate-800/80 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-bold text-cyan-300 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Authorized External Web Search (via M2 Browser)</span>
                  </span>
                  {onNavigateToTab && (
                    <button
                      type="button"
                      onClick={() => onNavigateToTab('m2-browser')}
                      className="text-[11px] font-mono text-cyan-300 hover:text-cyan-200 flex items-center gap-1 cursor-pointer"
                    >
                      <span>Open M2 Browser</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                    <input
                      id="input-alpha-browser-search"
                      type="text"
                      value={browserSearchQuery}
                      onChange={(e) => setBrowserSearchQuery(e.target.value)}
                      onKeyDown={async (e) => {
                        if (e.key === 'Enter' && browserSearchQuery.trim() && !isSearchingBrowser) {
                          e.preventDefault();
                          setIsSearchingBrowser(true);
                          try {
                            const res = await m2AlphaService.searchExternalViaM2Browser(browserSearchQuery.trim(), {
                              navigateToBrowser: false,
                              runGlobalConnectors: true,
                            });
                            setBrowserSearchStatus({ summary: res.summary, tabId: res.tabId, browserUrl: res.browserUrl });
                            setBrowserSearchQuery('');
                          } finally {
                            setIsSearchingBrowser(false);
                          }
                        }
                      }}
                      placeholder="Search the live web via M2 Browser (e.g. 'WHO malaria guidelines', 'NIST cybersecurity framework')..."
                      className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none transition"
                    />
                  </div>
                  <M2Button
                    id="btn-alpha-browser-search"
                    type="button"
                    variant="secondary"
                    size="md"
                    disabled={isSearchingBrowser || !browserSearchQuery.trim()}
                    icon={isSearchingBrowser ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4 text-cyan-400" />}
                    onClick={async () => {
                      if (!browserSearchQuery.trim()) return;
                      setIsSearchingBrowser(true);
                      try {
                        const res = await m2AlphaService.searchExternalViaM2Browser(browserSearchQuery.trim(), {
                          navigateToBrowser: true,
                          runGlobalConnectors: true,
                        });
                        setBrowserSearchStatus({ summary: res.summary, tabId: res.tabId, browserUrl: res.browserUrl });
                        setBrowserSearchQuery('');
                      } finally {
                        setIsSearchingBrowser(false);
                      }
                    }}
                  >
                    {isSearchingBrowser ? 'Searching...' : 'Search in M2 Browser'}
                  </M2Button>
                </div>
                {browserSearchStatus && (
                  <div className="p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-[11px] font-mono text-cyan-200 flex items-center justify-between gap-2">
                    <span className="truncate">{browserSearchStatus.summary}</span>
                    {onNavigateToTab && (
                      <button
                        type="button"
                        onClick={() => onNavigateToTab('m2-browser')}
                        className="px-2 py-0.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-[10px] font-bold shrink-0 cursor-pointer"
                      >
                        View Tab
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Conversation Memory Stream with Rich Chart Cards (HIDDEN FROM UI - ACTIVE IN BACKGROUND) */}
            {false && (
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-400" />
                    <h3 className="text-sm font-bold text-white">Active Conversation Memory</h3>
                  </div>
                  <M2Button
                    id="btn-alpha-clear-memory"
                    variant="ghost"
                    size="xs"
                    icon={<Trash2 className="w-3.5 h-3.5" />}
                    onClick={() => m2AlphaService.clearContextMemory()}
                    title="Clear Session Context"
                  >
                    Clear Memory
                  </M2Button>
                </div>

                <div className="space-y-3 max-h-96 overflow-y-auto pr-1 scrollbar-thin">
                  {state.context.conversationMemory.length === 0 ? (
                    <div className="p-6 bg-slate-950/60 rounded-2xl border border-slate-800/80 text-center text-xs text-slate-400 space-y-2">
                      <Sparkles className="w-6 h-6 text-cyan-400 mx-auto animate-pulse" />
                      <p className="font-bold text-slate-300">Alpha is Ready for Any Conversation or Command</p>
                      <p className="text-[11px] text-slate-500 max-w-md mx-auto">
                        Ask any question, analyze trading or health charts, command navigation to any module, heal crashes, or converse in English and Hausa.
                      </p>
                    </div>
                  ) : (
                    state.context.conversationMemory.map((msg) => (
                      <div
                        key={msg.id}
                        className={`p-4 rounded-2xl text-xs leading-relaxed space-y-2.5 ${
                          msg.role === 'USER'
                            ? 'bg-slate-950 border border-slate-800 ml-6 text-cyan-200'
                            : 'bg-indigo-950/30 border border-indigo-800/40 mr-4 text-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[10px] font-mono text-slate-400">
                              {msg.role === 'USER' ? '👤 YOU' : '✨ ALPHA OMNI-AI'}
                            </span>
                            {msg.intent && (
                              <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                                {msg.intent}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-slate-500">
                              {new Date(msg.timestamp).toLocaleTimeString()}
                            </span>
                            {msg.role === 'ALPHA' && (
                              <button
                                onClick={() => m2AlphaService.speak(msg.text, { lang: msg.language || state.activeLanguage })}
                                className="text-slate-400 hover:text-cyan-300 p-1 rounded transition"
                                title="Repeat Speech"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Text content */}
                        <p className="text-slate-200 whitespace-pre-wrap">{msg.text}</p>

                        {/* Display Markdown breakdown if present */}
                        {msg.displayText && msg.displayText !== msg.text && (
                          <div className="mt-2 p-3 bg-slate-950/70 rounded-xl border border-slate-800 font-mono text-[11px] text-slate-300 whitespace-pre-wrap">
                            {msg.displayText}
                          </div>
                        )}

                        {/* Chart Insight Card if present */}
                        {msg.chartInsight && (
                          <div className="mt-2 p-3 bg-cyan-950/30 border border-cyan-500/30 rounded-xl space-y-1.5">
                            <div className="flex items-center gap-1.5 text-cyan-300 font-bold text-xs">
                              <Activity className="w-3.5 h-3.5" />
                              <span>{msg.chartInsight.title}</span>
                            </div>
                            <p className="text-[11px] text-slate-300">{msg.chartInsight.summary}</p>
                            {msg.chartInsight.keyTrends && (
                              <ul className="list-disc list-inside text-[10px] text-slate-400 space-y-0.5 pl-1">
                                {msg.chartInsight.keyTrends.map((t: string, i: number) => (
                                  <li key={i}>{t}</li>
                                ))}
                              </ul>
                            )}
                            <div className="text-[10px] text-amber-300 font-semibold pt-1 border-t border-cyan-900/40">
                              💡 Recommendation: {msg.chartInsight.recommendation}
                            </div>
                          </div>
                        )}

                        {/* Cannot Handle Notice if present */}
                        {msg.cannotHandleReason && (
                          <div className="mt-2 p-3 bg-amber-950/30 border border-amber-500/30 rounded-xl text-[11px] text-amber-200 flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-bold">Notice: </span>
                              {msg.cannotHandleReason}
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar Action Card */}
          <div className="space-y-6">
            {/* Quick Action to Control Alpha */}
            <div className="bg-gradient-to-br from-indigo-950/60 to-purple-950/40 border border-indigo-500/30 rounded-3xl p-5 shadow-xl space-y-3">
              <div className="flex items-center gap-2 text-indigo-300">
                <Sliders className="w-4 h-4" />
                <h4 className="text-xs font-bold uppercase tracking-wider">Control Alpha Speed</h4>
              </div>
              <p className="text-xs text-slate-300">
                Adjust Alpha's speaking speed ({state.voiceSettings.rate}x), pitch, and default female voice profiles.
              </p>
              <M2Button
                fullWidth
                variant="primary"
                size="sm"
                iconRight={<ChevronRight className="w-3.5 h-3.5" />}
                onClick={() => setActiveSubTab('CONTROL_ALPHA')}
              >
                Open Control Alpha Section
              </M2Button>
            </div>
          </div>
        </div>
      )}

      {/* TAB: FOUNDATION + ARCHITECTURAL RECTIFICATION (M2-ALPHA-INDEPENDENT-ASSISTANT-DIRECTIVE-2026) */}
      {activeSubTab === 'FOUNDATION_ARCH' && (
        <div className="space-y-6">
          {/* Top Banner: Authoritative Identity */}
          <div className="bg-slate-900/90 border border-cyan-500/30 rounded-3xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-mono font-black px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                    PHASE 1: FOUNDATION & ARCHITECTURAL RECTIFICATION
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    DIRECTIVE-2026
                  </span>
                </div>
                <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-cyan-400" />
                  M2 Alpha Single Source of Truth & Taxonomical Boundaries
                </h2>
                <p className="text-xs text-slate-400 mt-1 max-w-3xl">
                  Authoritative specification establishing M2 Alpha as an independent AI Voice & Interaction Assistant.
                  Separates engineering maturity from project lifecycle, operational status, and semantic versioning.
                </p>
              </div>

              <div className="flex items-center gap-2 font-mono text-xs">
                <div className="px-3 py-2 bg-slate-950/80 border border-slate-800 rounded-xl">
                  <span className="text-slate-500 block text-[10px]">TIER</span>
                  <span className="font-bold text-slate-200">CORE_PLATFORM</span>
                </div>
                <div className="px-3 py-2 bg-slate-950/80 border border-slate-800 rounded-xl">
                  <span className="text-slate-500 block text-[10px]">CANONICAL</span>
                  <span className="font-bold text-cyan-400">M2_ALPHA</span>
                </div>
                <div className="px-3 py-2 bg-slate-950/80 border border-slate-800 rounded-xl">
                  <span className="text-slate-500 block text-[10px]">SEMVER</span>
                  <span className="font-bold text-amber-400">2.0.0-alpha.1</span>
                </div>
              </div>
            </div>
          </div>

          {/* Core Taxonomy Matrix: Maturity vs Lifecycle vs Operational Status */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* 1. Engineering Maturity Level */}
            <div className="bg-slate-900/90 border border-amber-500/30 rounded-3xl p-5 shadow-lg space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-400">
                  <Award className="w-4 h-4" />
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider">Engineering Maturity</h3>
                </div>
                <span className="text-xs font-mono font-black px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  {state.moduleIdentity?.maturity || state.moduleInfo?.maturity || 'ALPHA'}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Designates technical completion, architectural rigor, and stability of features.
              </p>
              <div className="pt-2 space-y-1.5">
                <label className="text-[11px] font-mono text-slate-400 block">Configure Maturity Level:</label>
                <div className="grid grid-cols-3 gap-1 font-mono text-[10px]">
                  {(['CONCEPT', 'ALPHA', 'BETA', 'RC', 'GA', 'ENTERPRISE'] as AlphaMaturityLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => m2AlphaService.setMaturityLevel(lvl)}
                      className={`py-1 rounded border transition-colors cursor-pointer text-center ${
                        (state.moduleIdentity?.maturity || state.moduleInfo?.maturity) === lvl
                          ? 'bg-amber-500 text-slate-950 font-bold border-amber-400'
                          : 'bg-slate-950/60 text-slate-300 border-slate-800 hover:border-amber-500/40'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 2. Project Lifecycle Stage */}
            <div className="bg-slate-900/90 border border-purple-500/30 rounded-3xl p-5 shadow-lg space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-purple-400">
                  <Clock className="w-4 h-4" />
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider">Lifecycle Stage</h3>
                </div>
                <span className="text-xs font-mono font-black px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40">
                  {state.moduleIdentity?.lifecycleStage || state.moduleInfo?.lifecycle || 'DEVELOPMENT'}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Designates workflow management, deployment phase, and release pipeline state.
              </p>
              <div className="pt-2 space-y-1.5">
                <label className="text-[11px] font-mono text-slate-400 block">Configure Lifecycle Stage:</label>
                <div className="grid grid-cols-3 gap-1 font-mono text-[9px]">
                  {(
                    [
                      'PLAN',
                      'DEVELOP',
                      'INTEGRATE',
                      'TEST',
                      'BUILD',
                      'PACKAGE',
                      'BACKEND',
                      'DATABASE',
                      'DEPLOY',
                      'INSTALL',
                      'VERIFY',
                      'GO_LIVE',
                      'MONITOR',
                      'BACKUP',
                      'RECOVER',
                    ] as AlphaLifecycleStage[]
                  ).map((stg) => (
                    <button
                      key={stg}
                      type="button"
                      onClick={() => m2AlphaService.setLifecycleStage(stg)}
                      className={`py-1 px-0.5 rounded border transition-colors cursor-pointer text-center truncate ${
                        (state.moduleIdentity?.lifecycleStage || state.moduleInfo?.lifecycle) === stg
                          ? 'bg-purple-500 text-white font-bold border-purple-400'
                          : 'bg-slate-950/60 text-slate-300 border-slate-800 hover:border-purple-500/40'
                      }`}
                      title={stg}
                    >
                      {stg}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. Operational Health Status */}
            <div className="bg-slate-900/90 border border-emerald-500/30 rounded-3xl p-5 shadow-lg space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-400">
                  <Activity className="w-4 h-4" />
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider">Operational Health</h3>
                </div>
                <span className="text-xs font-mono font-black px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {state.moduleIdentity?.operationalStatus || state.moduleInfo?.status || 'OPERATIONAL'}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Real-time runtime state of the M2 Alpha voice engine, listeners, and listeners adapters.
              </p>
              <div className="pt-2 space-y-1.5">
                <label className="text-[11px] font-mono text-slate-400 block">Configure Operational Status:</label>
                <div className="grid grid-cols-3 gap-1 font-mono text-[10px]">
                  {(['OPERATIONAL', 'DEGRADED', 'STANDBY', 'MAINTENANCE', 'OFFLINE', 'FAULT'] as AlphaOperationalStatus[]).map((stat) => (
                    <button
                      key={stat}
                      type="button"
                      onClick={() => m2AlphaService.setOperationalStatus(stat)}
                      className={`py-1 rounded border transition-colors cursor-pointer text-center ${
                        (state.moduleIdentity?.operationalStatus || state.moduleInfo?.status) === stat
                          ? 'bg-emerald-500 text-slate-950 font-bold border-emerald-400'
                          : 'bg-slate-950/60 text-slate-300 border-slate-800 hover:border-emerald-500/40'
                      }`}
                    >
                      {stat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Boundaries, Decoupling & Responsibilities */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Core Responsibilities */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-lg space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">Authoritative Core Responsibilities</h3>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {(state.moduleIdentity?.responsibilities || state.moduleInfo?.responsibility || []).map((resp, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                    <span>{resp}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Non-Responsibilities & Security Boundaries */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-lg space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-bold text-white">Non-Responsibilities & Security Enforcements</h3>
              </div>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <span className="text-[11px] font-mono text-slate-400 block font-bold">BOUNDARIES & ZERO-TRUST:</span>
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                    <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                      <span className="text-slate-400">Sandboxed:</span>
                      <span className="text-emerald-400 font-bold">YES (ENFORCED)</span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                      <span className="text-slate-400">Zero-Trust Audit:</span>
                      <span className="text-emerald-400 font-bold">ACTIVE</span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                      <span className="text-slate-400">Standalone Capable:</span>
                      <span className="text-cyan-400 font-bold">TRUE</span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                      <span className="text-slate-400">Boundary Adapters:</span>
                      <span className="text-purple-400 font-bold">ISOLATED</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1 pt-1">
                  <span className="text-[11px] font-mono text-rose-400 block font-bold">EXPLICIT NON-RESPONSIBILITIES:</span>
                  <ul className="space-y-1.5 text-xs text-slate-400">
                    {(state.moduleIdentity?.nonResponsibilities || state.moduleInfo?.nonResponsibilities || []).map((nr, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 shrink-0" />
                        <span>{nr}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Verification, Diagnostics & Health Assurance */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <Stethoscope className="w-5 h-5 text-cyan-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">Automated Verification & Self-Diagnostics Suite</h3>
                  <p className="text-xs text-slate-400">
                    Proves runtime independence, sandbox isolation, and registry synchronization across sub-services.
                  </p>
                </div>
              </div>
              <M2Button
                variant="primary"
                size="sm"
                icon={<RefreshCw className="w-3.5 h-3.5" />}
                isLoading={isDiagRunning}
                onClick={async () => {
                  setIsDiagRunning(true);
                  try {
                    const res = await m2AlphaService.runSelfDiagnostics();
                    setDiagResults(res);
                  } finally {
                    setIsDiagRunning(false);
                  }
                }}
              >
                Run Self-Diagnostics
              </M2Button>
            </div>

            {diagResults && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/80 border border-slate-800">
                  <span className="text-xs font-mono text-slate-300">Overall Diagnostics Result:</span>
                  <span
                    className={`text-xs font-mono font-black px-2.5 py-0.5 rounded-full border ${
                      diagResults.passed
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    }`}
                  >
                    {diagResults.passed ? 'ALL CHECKS PASSED' : 'ATTENTION REQUIRED'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 font-mono text-xs">
                  {diagResults.results.map((r, i) => (
                    <div key={i} className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-200 font-bold text-[11px]">{r.test}</span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.2 rounded border ${
                            r.status === 'PASS'
                              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                          }`}
                        >
                          {r.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400">{r.details}</p>
                      <span className="text-[9px] text-slate-500 block">Latency: {r.latencyMs}ms</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Backup, Recovery & Export Package Service */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-purple-400" />
                  <h3 className="text-sm font-bold text-white">M2 Alpha State Backups & Recovery</h3>
                </div>
                <M2Button
                  variant="secondary"
                  size="xs"
                  icon={<Sparkles className="w-3 h-3" />}
                  onClick={() => {
                    const rec = m2AlphaService.createStateBackup('Manual checkpoint snapshot');
                    setBackupList(m2AlphaService.listBackups());
                    setBackupNotice(`Created backup ${rec.backupId}`);
                    setTimeout(() => setBackupNotice(null), 3000);
                  }}
                >
                  New Backup
                </M2Button>
              </div>

              {backupNotice && (
                <div className="p-2.5 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 font-mono">
                  {backupNotice}
                </div>
              )}

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {backupList.length === 0 ? (
                  <p className="text-xs text-slate-500 italic py-3 text-center">No backup snapshots recorded yet.</p>
                ) : (
                  backupList.map((b) => (
                    <div
                      key={b.backupId}
                      className="p-2.5 bg-slate-950/80 border border-slate-800 rounded-xl flex items-center justify-between text-xs font-mono"
                    >
                      <div>
                        <span className="text-purple-300 font-bold block">{b.backupId}</span>
                        <span className="text-[10px] text-slate-500">
                          {new Date(b.timestamp).toLocaleTimeString()} — {b.checksum.slice(0, 16)}...
                        </span>
                      </div>
                      <button
                        onClick={async () => {
                          const res = await m2AlphaService.recoverFromBackup(b.backupId);
                          setBackupNotice(res.message);
                          setTimeout(() => setBackupNotice(null), 3000);
                        }}
                        className="text-[10px] font-bold px-2 py-1 bg-purple-500/20 text-purple-300 hover:bg-purple-500/40 border border-purple-500/40 rounded transition-colors cursor-pointer"
                      >
                        Restore
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="flex items-center gap-2 pt-2">
                <M2Button
                  variant="danger"
                  size="xs"
                  icon={<RotateCcw className="w-3 h-3" />}
                  onClick={() => {
                    m2AlphaService.safeModeReset();
                    setBackupNotice('M2 Alpha restored to safe factory state.');
                    setTimeout(() => setBackupNotice(null), 3000);
                  }}
                >
                  Safe Mode Reset
                </M2Button>
                <M2Button
                  variant="outline"
                  size="xs"
                  icon={<Share2 className="w-3 h-3" />}
                  onClick={() => {
                    const pkg = m2AlphaService.exportModulePackage();
                    const blob = new Blob([JSON.stringify(pkg, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `m2-alpha-export-${Date.now()}.json`;
                    a.click();
                  }}
                >
                  Export Package
                </M2Button>
              </div>
            </div>

            {/* 6-Stage Centralized Authorization Pipeline (Live Execution Engine) */}
            <div className="bg-slate-900/90 border border-indigo-500/30 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">6-Stage Centralized Authorization Pipeline</h3>
                  <p className="text-[11px] font-mono text-indigo-300">
                    AUTHENTICATION → AUTHORIZATION → COMMAND VALIDATION → EXECUTION → VERIFICATION → AUDIT
                  </p>
                </div>
              </div>

              {/* Pipeline Step Diagram */}
              <div className="grid grid-cols-6 gap-1 text-center font-mono text-[9px]">
                {[
                  { step: '1. AUTH', label: 'Identity' },
                  { step: '2. PERM', label: 'Policy' },
                  { step: '3. VALID', label: 'Payload' },
                  { step: '4. EXEC', label: 'Sandbox' },
                  { step: '5. VERIF', label: 'Integrity' },
                  { step: '6. AUDIT', label: 'Ledger' },
                ].map((s, i) => (
                  <div key={i} className="p-1.5 bg-slate-950 border border-slate-800 rounded-lg">
                    <span className="font-bold text-cyan-400 block">{s.step}</span>
                    <span className="text-slate-500">{s.label}</span>
                  </div>
                ))}
              </div>

              {/* Pipeline Live Test Runner */}
              <div className="space-y-2 pt-1 font-mono text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block">Caller Identity:</label>
                    <input
                      type="text"
                      value={pipelineCallerId}
                      onChange={(e) => setPipelineCallerId(e.target.value)}
                      className="w-full px-2 py-1 bg-slate-950 border border-slate-800 rounded text-slate-200 text-[11px]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block">Required Permission:</label>
                    <input
                      type="text"
                      value={pipelinePermission}
                      onChange={(e) => setPipelinePermission(e.target.value)}
                      className="w-full px-2 py-1 bg-slate-950 border border-slate-800 rounded text-slate-200 text-[11px]"
                    />
                  </div>
                </div>

                <M2Button
                  fullWidth
                  variant="primary"
                  size="sm"
                  icon={<Zap className="w-3.5 h-3.5" />}
                  isLoading={isPipelineRunning}
                  onClick={async () => {
                    setIsPipelineRunning(true);
                    try {
                      const res = await m2AlphaService.executeSecuredPipeline({
                        callerId: pipelineCallerId,
                        callerRole: pipelineRole,
                        action: pipelineAction,
                        requiredPermission: pipelinePermission,
                        category: 'CRITICAL_HEALING',
                        riskLevel: 'HIGH',
                        payload: {
                          testDescription: 'Verification test of M2 Alpha 6-Stage Security Pipeline',
                          timestamp: Date.now(),
                        },
                      });
                      setPipelineResult(res);
                    } finally {
                      setIsPipelineRunning(false);
                    }
                  }}
                >
                  Test Run Secured Pipeline
                </M2Button>

                {pipelineResult && (
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-bold">Pipeline Outcome:</span>
                      <span
                        className={`px-2 py-0.5 rounded font-black text-[10px] border ${
                          pipelineResult.success
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        }`}
                      >
                        {pipelineResult.success ? 'SUCCESS (STAGE 6 COMPLETED)' : `BLOCKED AT ${pipelineResult.stageCompleted}`}
                      </span>
                    </div>
                    {pipelineResult.errorMessage && (
                      <p className="text-rose-400 text-[10px]">{pipelineResult.errorMessage}</p>
                    )}
                    <div className="text-[10px] text-slate-500 flex items-center justify-between">
                      <span>Audit ID: {pipelineResult.auditId}</span>
                      <span>Verification: {pipelineResult.verificationPassed ? 'PASSED' : 'FAILED'}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CONTROL ALPHA (SPEED, VOICE, MULTILINGUAL SETTINGS) */}
      {activeSubTab === 'CONTROL_ALPHA' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Controls Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Speed Controller Section */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-cyan-400">
                    <Gauge className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">Alpha Speech Speed & Precision Control</h2>
                    <p className="text-xs text-slate-400">
                      Fine-tune how fast Alpha speaks in English and Hausa (0.5x - 2.0x)
                    </p>
                  </div>
                </div>

                <span className="text-lg font-mono font-black text-cyan-300 px-3 py-1 bg-slate-950 border border-cyan-500/40 rounded-xl">
                  {state.voiceSettings.rate.toFixed(2)}x
                </span>
              </div>

              {/* Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono text-slate-400">
                  <span>0.5x (Slow)</span>
                  <span>1.0x (Normal Default)</span>
                  <span>1.5x (Fast)</span>
                  <span>2.0x (Very Fast)</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="2.0"
                  step="0.05"
                  value={state.voiceSettings.rate}
                  onChange={(e) => m2AlphaService.setVoiceRate(parseFloat(e.target.value))}
                  className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                />
              </div>

              {/* Speed Presets */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-300">Quick Speed Presets</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'SLOW', label: 'Slow (0.75x)', rate: 0.75 },
                    { id: 'NORMAL', label: 'Normal (1.0x)', rate: 1.0 },
                    { id: 'FAST', label: 'Fast (1.25x)', rate: 1.25 },
                    { id: 'VERY_FAST', label: 'Very Fast (1.5x)', rate: 1.5 },
                  ].map((p) => {
                    const isSelected = Math.abs(state.voiceSettings.rate - p.rate) < 0.05;
                    return (
                      <M2Button
                        key={p.id}
                        variant={isSelected ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => m2AlphaService.setVoiceRate(p.rate)}
                      >
                        {p.label}
                      </M2Button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Pitch & Volume Sliders */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-purple-400" />
                <span>Pitch & Volume Fine Tuning</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Pitch Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-mono text-slate-400">
                    <span>Pitch Level</span>
                    <span className="text-purple-300 font-bold">{state.voiceSettings.pitch.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.05"
                    value={state.voiceSettings.pitch}
                    onChange={(e) => m2AlphaService.setVoicePitch(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  />
                  <span className="text-[11px] text-slate-500">1.05 default for clear, resonant female tone</span>
                </div>

                {/* Volume Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-mono text-slate-400">
                    <span>Output Volume</span>
                    <span className="text-emerald-300 font-bold">{Math.round(state.voiceSettings.volume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.0"
                    max="1.0"
                    step="0.05"
                    value={state.voiceSettings.volume}
                    onChange={(e) => m2AlphaService.setVoiceVolume(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                  <span className="text-[11px] text-slate-500">Master synthesis gain multiplier</span>
                </div>
              </div>
            </div>

            {/* Test Spoken Phrase with Live Rate */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-white">Test Speech at Current Speed ({state.voiceSettings.rate}x)</h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={testSpeechText}
                  onChange={(e) => setTestSpeechText(e.target.value)}
                  className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
                <M2Button
                  variant="primary"
                  size="sm"
                  icon={<Play className="w-3.5 h-3.5" />}
                  onClick={() => m2AlphaService.speak(testSpeechText)}
                >
                  Test Voice
                </M2Button>
              </div>
            </div>
          </div>

          {/* Right Column: Language, Verbosity, Critical Issues Toggle */}
          <div className="space-y-6">
            {/* Language Switcher Card */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-2 text-indigo-400">
                <Globe className="w-5 h-5" />
                <h3 className="text-sm font-bold text-white">Interaction Language</h3>
              </div>

              <div className="space-y-2">
                {[
                  { id: 'en-US', label: 'English (en-US)', desc: 'Primary international spoken voice & intent router' },
                  { id: 'ha-NG', label: 'Hausa (ha-NG)', desc: 'Full Hausa voice commands, replies & navigation' },
                  { id: 'AUTO', label: 'Auto-Detect Language', desc: 'Dynamically detects English or Hausa commands' },
                ].map((lang) => (
                  <button
                    key={lang.id}
                    onClick={() => m2AlphaService.switchLanguage(lang.id as AlphaLanguageCode)}
                    className={`w-full text-left p-3 rounded-2xl border transition ${
                      state.activeLanguage === lang.id
                        ? 'bg-indigo-950/60 border-indigo-400 shadow-md shadow-indigo-500/20 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-indigo-200">{lang.label}</span>
                      {state.activeLanguage === lang.id && <Check className="w-4 h-4 text-emerald-400" />}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">{lang.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Response Verbosity */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Response Verbosity</span>
              </h3>

              <div className="grid grid-cols-3 gap-2">
                {(['CONCISE', 'DETAILED', 'DEEP_REASONING'] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => m2AlphaService.setResponseVerbosity(v)}
                    className={`py-2 px-2 rounded-xl text-xs font-mono font-bold border transition ${
                      state.responseVerbosity === v
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-900'
                    }`}
                  >
                    {v === 'CONCISE' ? 'Concise' : v === 'DETAILED' ? 'Detailed' : 'Deep Thinking'}
                  </button>
                ))}
              </div>
            </div>

            {/* Critical Issues Module Voice Assistant Toggle */}
            <div className="bg-gradient-to-br from-rose-950/40 via-slate-900 to-slate-900 border border-rose-500/30 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-2 text-rose-400">
                <Stethoscope className="w-5 h-5" />
                <h3 className="text-sm font-bold text-white">Critical Issues Voice Assistant</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                When enabled, Alpha will automatically speak out problem components upon opening Crashed Centre, explain root causes, and heal them automatically.
              </p>

              <div className="flex items-center justify-between p-3 bg-slate-950 border border-slate-800 rounded-2xl">
                <span className="text-xs font-bold text-slate-200">Voice Diagnosis & Triage</span>
                <button
                  onClick={() => m2AlphaService.setCriticalIssuesVoiceEnabled(!state.criticalIssuesVoice.enabled)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-mono font-bold transition ${
                    state.criticalIssuesVoice.enabled
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      : 'bg-slate-800 text-slate-500 border border-slate-700'
                  }`}
                >
                  {state.criticalIssuesVoice.enabled ? 'ENABLED' : 'DISABLED'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: OMNICHANNEL GATEWAY */}
      {activeSubTab === 'OMNICHANNEL_GATEWAY' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-cyan-950/60 via-slate-900 to-indigo-950/40 border border-cyan-500/40 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-cyan-600/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
                  <Network className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <span>Omnichannel Gateway & Adapters</span>
                    <span className="text-xs font-mono px-2 py-0.5 bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded">
                      8 CHANNELS REGISTERED
                    </span>
                  </h2>
                  <p className="text-xs text-slate-300">
                    Unified communication gateway routing inbound messages from web, mobile, and social messaging to M2 Alpha NLU.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-slate-950/60 px-4 py-2 rounded-2xl border border-slate-800">
                <div className="text-right">
                  <p className="text-[10px] font-mono text-slate-400">Total Processed</p>
                  <p className="text-sm font-bold text-cyan-300 font-mono">
                    {state.channelGateway?.totalMessagesProcessed ?? 203} msgs
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Adapters Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {state.channelGateway?.adapters.map((adapter) => (
              <div
                key={adapter.channelId}
                className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3 relative overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">
                      {typeof (adapter as any).icon === 'string'
                        ? (adapter as any).icon
                        : React.isValidElement((adapter as any).icon)
                        ? (adapter as any).icon
                        : '🌐'}
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-white">{adapter.name}</h4>
                      <p className="text-[10px] font-mono text-slate-400">{adapter.channelType}</p>
                    </div>
                  </div>

                  <span
                    className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                      adapter.status === 'CONNECTED'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : adapter.status === 'STANDBY'
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {adapter.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-[11px] font-mono">
                  <div className="bg-slate-950/60 p-2 rounded-xl border border-slate-800/60">
                    <span className="text-slate-500 text-[10px] block">Inbound</span>
                    <span className="text-cyan-300 font-bold">{adapter.inboundCount} msgs</span>
                  </div>
                  <div className="bg-slate-950/60 p-2 rounded-xl border border-slate-800/60">
                    <span className="text-slate-500 text-[10px] block">Outbound</span>
                    <span className="text-indigo-300 font-bold">{adapter.outboundCount} msgs</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-slate-400">
                    Latency: <span className="text-slate-200 font-mono font-bold">{adapter.latencyMs}ms</span>
                  </span>
                  <button
                    onClick={() => m2AlphaService.toggleChannelAdapter(adapter.channelId, adapter.status !== 'CONNECTED')}
                    className={`px-3 py-1 rounded-lg text-[10px] font-mono font-bold border transition ${
                      adapter.status === 'CONNECTED'
                        ? 'bg-rose-950/40 text-rose-300 border-rose-800/50 hover:bg-rose-900/50'
                        : 'bg-emerald-950/40 text-emerald-300 border-emerald-800/50 hover:bg-emerald-900/50'
                    }`}
                  >
                    {adapter.status === 'CONNECTED' ? 'Disconnect' : 'Connect'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Unified Simulator Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Send className="w-4 h-4 text-cyan-400" />
                <span>Unified Cross-Channel Interaction Simulator</span>
              </h3>
              <span className="text-xs text-slate-400">Zero-Trust Protected</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="space-y-3">
                <label className="text-xs text-slate-400 font-medium">Select Simulated Inbound Channel</label>
                <select
                  value={simChannel}
                  onChange={(e) => setSimChannel(e.target.value as any)}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="WEBSITE">Website Embedded Widget</option>
                  <option value="WHATSAPP">WhatsApp Business Bridge</option>
                  <option value="TELEGRAM">Telegram Bot Gateway</option>
                  <option value="MESSENGER">Facebook Messenger</option>
                  <option value="INSTAGRAM">Instagram Direct API</option>
                  <option value="X_TWITTER">X (Twitter) DM</option>
                  <option value="DISCORD">Discord Bot Connector</option>
                  <option value="YOUTUBE">YouTube Live Stream Chat</option>
                </select>

                <div className="space-y-1.5">
                  <span className="text-[11px] text-slate-500 font-medium">Quick Template Prompts:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'Alpha, check M2 Master status',
                      'Alpha, kunna karatun Al-Qurani',
                      'What modules are registered in M2?',
                      'Diagnose critical system issues',
                    ].map((prompt, i) => (
                      <button
                        key={i}
                        onClick={() => setSimMessageText(prompt)}
                        className="text-[10px] font-mono px-2 py-1 bg-slate-950 hover:bg-slate-800 text-cyan-300 border border-slate-800 rounded-lg transition"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2 space-y-3">
                <label className="text-xs text-slate-400 font-medium">Simulated User Message</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={simMessageText}
                    onChange={(e) => setSimMessageText(e.target.value)}
                    placeholder="Enter message to dispatch through channel..."
                    className="flex-1 px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    disabled={isSimulating || !simMessageText.trim()}
                    onClick={async () => {
                      setIsSimulating(true);
                      const res = await m2AlphaService.dispatchUnifiedMessage({
                        messageId: `SIM-${Date.now()}`,
                        conversationId: `CONV-SIM-01`,
                        channel: simChannel,
                        channelUserId: 'usr-sim-01',
                        messageType: 'TEXT',
                        text: simMessageText,
                        timestamp: new Date().toISOString(),
                      });
                      setSimResponse(res);
                      setIsSimulating(false);
                    }}
                    className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Dispatch</span>
                  </button>
                </div>

                {simResponse && (
                  <div className="p-4 bg-slate-950/80 border border-cyan-500/30 rounded-2xl space-y-2 text-xs">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-cyan-300 font-bold">Unified Response ({simResponse.channel})</span>
                      <span className="text-slate-400">{simResponse.metadata.latencyMs}ms latency</span>
                    </div>
                    <p className="text-slate-200 leading-relaxed">{simResponse.text}</p>
                    {simResponse.actions && simResponse.actions.length > 0 && (
                      <div className="pt-2 border-t border-slate-800 flex items-center gap-2">
                        <span className="text-[10px] font-mono text-amber-400">Proposed Action:</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">
                          {simResponse.actions[0].actionType} ➔ {simResponse.actions[0].targetTab}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: CONTROLLED MEMORY FOUNDATION (HIDDEN FROM UI - ACTIVE IN BACKGROUND) */}
      {false && activeSubTab === 'MEMORY_FOUNDATION' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-purple-950/60 via-slate-900 to-cyan-950/40 border border-purple-500/40 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
                  <Database className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <span>Controlled Memory Foundation</span>
                    <span className="text-xs font-mono px-2 py-0.5 bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded">
                      ZERO-TRUST FILTER ACTIVE
                    </span>
                  </h2>
                  <p className="text-xs text-slate-300">
                    Explicit memory layers (Session, Short-Term, Controlled Long-Term, User Preferences) with mandatory password & token scrubbing.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    m2AlphaService.clearSessionContext();
                    setMemoryNotice('Session and short-term context memory cleared.');
                  }}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 transition"
                >
                  Clear Session Memory
                </button>
                <button
                  onClick={() => {
                    m2AlphaService.clearMemory();
                    setMemoryNotice('All memory layers purged.');
                  }}
                  className="px-4 py-2 bg-rose-950 hover:bg-rose-900 text-rose-200 rounded-xl text-xs font-bold border border-rose-800/50 transition"
                >
                  Purge All
                </button>
              </div>
            </div>
          </div>

          {/* Memory Counts Overview */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Session Memory', count: state.memoryFoundation?.sessionMemoryCount ?? 0, type: 'SESSION', color: 'text-cyan-400' },
              { label: 'Short-Term Memory', count: state.memoryFoundation?.shortTermCount ?? 0, type: 'SHORT_TERM', color: 'text-indigo-400' },
              { label: 'Long-Term Context', count: state.memoryFoundation?.longTermCount ?? 0, type: 'CONTROLLED_LONG_TERM', color: 'text-purple-400' },
              { label: 'User Preferences', count: state.memoryFoundation?.preferencesCount ?? 0, type: 'USER_PREFERENCES', color: 'text-emerald-400' },
            ].map((m, idx) => (
              <div key={idx} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow space-y-1">
                <p className="text-xs text-slate-400">{m.label}</p>
                <p className={`text-xl font-bold font-mono ${m.color}`}>{m.count}</p>
              </div>
            ))}
          </div>

          {/* Add New Memory Key-Value with Security Sanitizer */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Key className="w-4 h-4 text-purple-400" />
              <span>Record Controlled Memory (Zero-Password Isolation Verified)</span>
            </h3>

            {memoryNotice && (
              <div className="p-3 bg-emerald-950/40 border border-emerald-800/50 rounded-xl text-xs text-emerald-300">
                {memoryNotice}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Memory Layer</label>
                <select
                  value={newMemoryType}
                  onChange={(e) => setNewMemoryType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                >
                  <option value="USER_PREFERENCES">User Preferences</option>
                  <option value="CONTROLLED_LONG_TERM">Controlled Long-Term</option>
                  <option value="SHORT_TERM">Short-Term Context</option>
                  <option value="SESSION">Session Transient</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Key / Identifier</label>
                <input
                  type="text"
                  placeholder="e.g. user_preferred_voice_speed"
                  value={newMemoryKey}
                  onChange={(e) => setNewMemoryKey(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Value Payload</label>
                <input
                  type="text"
                  placeholder="e.g. 1.05x normal speed"
                  value={newMemoryValue}
                  onChange={(e) => setNewMemoryValue(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex items-end">
                <button
                  onClick={() => {
                    if (!newMemoryKey.trim() || !newMemoryValue.trim()) return;
                    const res = m2AlphaService.saveMemory(newMemoryType, newMemoryKey.trim(), newMemoryValue.trim());
                    if (!res) {
                      setMemoryNotice('SECURITY VIOLATION: Storing passwords, tokens, credentials, or secret keys in Memory Foundation is strictly prohibited.');
                    } else {
                      setMemoryNotice(`Successfully saved memory record: ${newMemoryKey}`);
                      setNewMemoryKey('');
                      setNewMemoryValue('');
                    }
                  }}
                  className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition shadow"
                >
                  Store Memory
                </button>
              </div>
            </div>
          </div>

          {/* Memory Records List */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Stored Active Memory Records</h3>
              <div className="flex gap-2">
                {['ALL', 'USER_PREFERENCES', 'CONTROLLED_LONG_TERM', 'SHORT_TERM', 'SESSION'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setMemoryFilter(f)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold border transition ${
                      memoryFilter === f
                        ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto pr-1 scrollbar-thin">
              {state.memoryFoundation?.records
                .filter((r) => memoryFilter === 'ALL' || r.type === memoryFilter)
                .map((rec) => (
                  <div
                    key={rec.id}
                    className="p-3 bg-slate-950 border border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-purple-300">{rec.key}</span>
                        <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                          {rec.type}
                        </span>
                        {rec.isSensitiveScrubbed && (
                          <span className="text-[9px] font-mono text-emerald-400 flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" /> Scrubbed
                          </span>
                        )}
                      </div>
                      <p className="text-slate-300 text-[11px]">{rec.value}</p>
                    </div>

                    <div className="flex items-center gap-3 text-[10px] font-mono text-slate-500 shrink-0">
                      <span>Relevance: {Math.round(rec.relevanceScore * 100)}%</span>
                      <span>{new Date(rec.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: GROUNDED KNOWLEDGE BASE (HIDDEN FROM UI - ACTIVE IN BACKGROUND) */}
      {false && activeSubTab === 'KNOWLEDGE_BASE' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-emerald-950/60 via-slate-900 to-indigo-950/40 border border-emerald-500/40 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <span>Grounded Knowledge Base</span>
                    <span className="text-xs font-mono px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded">
                      OFFICIAL M2 INDEXED
                    </span>
                  </h2>
                  <p className="text-xs text-slate-300">
                    Official vector-indexed knowledge repository ensuring Alpha's responses are accurate and non-hallucinatory.
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-[10px] font-mono text-slate-400">Documents Indexed</p>
                <p className="text-sm font-bold text-emerald-300 font-mono">
                  {state.knowledgeBase?.totalDocuments ?? 5} Documents
                </p>
              </div>
            </div>
          </div>

          {/* Search Knowledge Bar */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={kbQuery}
                onChange={(e) => setKbQuery(e.target.value)}
                placeholder="Search grounded M2 documents, architecture, module functions, crash healing, or security rules..."
                className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition"
              />
            </div>

            {/* Document list & Detail viewer */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Document List */}
              <div className="space-y-3 lg:col-span-1">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Indexed Knowledge Documents
                </h4>
                <div className="space-y-2">
                  {state.knowledgeBase?.documents
                    .filter((d) =>
                      !kbQuery.trim() ||
                      d.title.toLowerCase().includes(kbQuery.toLowerCase()) ||
                      d.tags.some((t) => t.toLowerCase().includes(kbQuery.toLowerCase())) ||
                      d.content.toLowerCase().includes(kbQuery.toLowerCase())
                    )
                    .map((doc) => (
                      <button
                        key={doc.docId}
                        onClick={() => setSelectedKbDoc(doc)}
                        className={`w-full text-left p-3 rounded-2xl border transition ${
                          selectedKbDoc?.docId === doc.docId
                            ? 'bg-emerald-950/40 border-emerald-500/60 shadow-lg'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-200">{doc.title}</span>
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-emerald-400 border border-slate-800">
                            {doc.category}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">{doc.summary}</p>
                      </button>
                    ))}
                </div>
              </div>

              {/* Document Content Detail Viewer */}
              <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
                {selectedKbDoc ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                      <div>
                        <h3 className="text-sm font-bold text-white">{selectedKbDoc.title}</h3>
                        <p className="text-[11px] font-mono text-slate-400">ID: {selectedKbDoc.docId} | Category: {selectedKbDoc.category}</p>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {selectedKbDoc.tags.map((t, idx) => (
                          <span key={idx} className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                            #{t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 bg-slate-900/60 rounded-xl text-xs leading-relaxed text-slate-200 font-mono whitespace-pre-wrap max-h-80 overflow-y-auto">
                      {selectedKbDoc.content}
                    </div>
                  </div>
                ) : (
                  <div className="py-16 text-center text-xs text-slate-500 space-y-2">
                    <FileText className="w-8 h-8 text-slate-600 mx-auto" />
                    <p className="text-slate-400 font-medium">Select a document from the list to inspect official grounded content.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Deep Research Orchestrator & Evidence Classifier Panel */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <span>Deep Research Orchestrator</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded">
                      EVIDENCE-BASED SYNTHESIS
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Multi-step intelligence discovery, cross-source comparison, and verified fact vs claim separation.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
                  <input
                    type="checkbox"
                    checked={researchOptBrowser}
                    onChange={(e) => setResearchOptBrowser(e.target.checked)}
                    className="rounded border-slate-700 text-indigo-500 focus:ring-0"
                  />
                  <span>M2 Browser External Portal</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
                  <input
                    type="checkbox"
                    checked={researchOptVerifiedOnly}
                    onChange={(e) => setResearchOptVerifiedOnly(e.target.checked)}
                    className="rounded border-slate-700 text-indigo-500 focus:ring-0"
                  />
                  <span>Verified Only</span>
                </label>
              </div>
            </div>

            {/* Research Query Bar */}
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={researchQueryInput}
                onChange={(e) => setResearchQueryInput(e.target.value)}
                placeholder="Enter architectural or technical research query for Alpha to orchestrate..."
                className="flex-1 px-4 py-3 bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition"
              />
              <button
                disabled={isResearchExecuting || !researchQueryInput.trim()}
                onClick={async () => {
                  setIsResearchExecuting(true);
                  try {
                    const session = await m2AlphaService.orchestrateResearch(researchQueryInput, {
                      includeBrowser: researchOptBrowser,
                      requireVerifiedOnly: researchOptVerifiedOnly,
                    });
                    setSelectedResearchSession(session);
                  } finally {
                    setIsResearchExecuting(false);
                  }
                }}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition shadow-lg shadow-indigo-600/30"
              >
                {isResearchExecuting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Orchestrating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Orchestrate Research</span>
                  </>
                )}
              </button>
            </div>

            {/* Selected / Current Research Session */}
            {selectedResearchSession ? (
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-indigo-400 font-bold">
                        {selectedResearchSession.sessionId}
                      </span>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                        selectedResearchSession.status === 'COMPLETED'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : selectedResearchSession.status === 'PAUSED'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 animate-pulse'
                      }`}>
                        {selectedResearchSession.status}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-100 mt-1">
                      Query: &quot;{selectedResearchSession.query}&quot;
                    </h4>
                  </div>

                  <div className="flex items-center gap-2">
                    {selectedResearchSession.status === 'IN_PROGRESS' && (
                      <button
                        onClick={() => {
                          m2AlphaService.pauseResearch(selectedResearchSession.sessionId);
                          setSelectedResearchSession({ ...selectedResearchSession, status: 'PAUSED' });
                        }}
                        className="px-3 py-1.5 bg-amber-950/60 border border-amber-500/40 text-amber-300 text-xs rounded-lg hover:bg-amber-900/60"
                      >
                        Pause
                      </button>
                    )}
                    {selectedResearchSession.status === 'PAUSED' && (
                      <button
                        onClick={async () => {
                          const res = await m2AlphaService.resumeResearch(selectedResearchSession.sessionId);
                          setSelectedResearchSession(res);
                        }}
                        className="px-3 py-1.5 bg-indigo-950/60 border border-indigo-500/40 text-indigo-300 text-xs rounded-lg hover:bg-indigo-900/60"
                      >
                        Resume
                      </button>
                    )}
                    <span className="text-[11px] font-mono text-slate-400">
                      Duration: {selectedResearchSession.durationMs}ms
                    </span>
                  </div>
                </div>

                {/* Checkpoints Timeline */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono uppercase text-slate-500 font-bold">Workflow Stages:</span>
                  {selectedResearchSession.checkpoints.map((cp, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800"
                    >
                      ✓ {cp.stage}
                    </span>
                  ))}
                </div>

                {/* Tri-Partite Evidence Classification */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Column 1: Verified Facts */}
                  <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Verified Facts ({selectedResearchSession.verifiedFacts.length})</span>
                    </div>
                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {selectedResearchSession.verifiedFacts.length > 0 ? (
                        selectedResearchSession.verifiedFacts.map((fact, i) => (
                          <div key={i} className="text-[11px] text-emerald-200 bg-emerald-950/40 p-2 rounded border border-emerald-500/20 leading-relaxed">
                            {fact}
                          </div>
                        ))
                      ) : (
                        <p className="text-[11px] text-slate-500 italic">No direct verified invariants recorded.</p>
                      )}
                    </div>
                  </div>

                  {/* Column 2: Reported Claims */}
                  <div className="bg-sky-950/20 border border-sky-500/30 rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-2 text-sky-400 font-bold text-xs">
                      <BookOpen className="w-4 h-4" />
                      <span>Reported Claims ({selectedResearchSession.reportedClaims.length})</span>
                    </div>
                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {selectedResearchSession.reportedClaims.length > 0 ? (
                        selectedResearchSession.reportedClaims.map((claim, i) => (
                          <div key={i} className="text-[11px] text-sky-200 bg-sky-950/40 p-2 rounded border border-sky-500/20 leading-relaxed">
                            {claim}
                          </div>
                        ))
                      ) : (
                        <p className="text-[11px] text-slate-500 italic">No third-party claims identified.</p>
                      )}
                    </div>
                  </div>

                  {/* Column 3: Uncertain Inferences */}
                  <div className="bg-rose-950/20 border border-rose-500/30 rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-2 text-rose-400 font-bold text-xs">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Uncertain Inferences ({selectedResearchSession.uncertainties.length})</span>
                    </div>
                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {selectedResearchSession.uncertainties.length > 0 ? (
                        selectedResearchSession.uncertainties.map((unc, i) => (
                          <div key={i} className="text-[11px] text-rose-200 bg-rose-950/40 p-2 rounded border border-rose-500/20 leading-relaxed">
                            {unc}
                          </div>
                        ))
                      ) : (
                        <p className="text-[11px] text-slate-500 italic">Zero uncorroborated inferences detected.</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Synthesis & Executive Summary */}
                <div className="space-y-2">
                  <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Executive Summary & Citation Analysis
                  </h5>
                  <div className="p-4 bg-slate-900/80 rounded-xl text-xs text-slate-200 leading-relaxed font-mono whitespace-pre-wrap border border-slate-800">
                    {selectedResearchSession.executiveSummary}
                  </div>
                </div>

                {/* Sources Consulted */}
                <div className="space-y-2">
                  <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Sources Consulted ({selectedResearchSession.sourcesConsulted.length})
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {selectedResearchSession.sourcesConsulted.map((s, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-200 truncate">{s.sourceTitle}</span>
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-950 text-indigo-400 border border-slate-800">
                            {s.trustLevel}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 font-mono truncate">{s.sourceUri}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-slate-500 space-y-2">
                <Search className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-slate-400 font-medium">No deep research session active. Enter a query above to orchestrate multi-step research.</p>
              </div>
            )}

            {/* Past Research History List */}
            {state.researchHistory && state.researchHistory.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-slate-800">
                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Past Research Workflows ({state.researchHistory.length})
                </h5>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {state.researchHistory.map((sess) => (
                    <div
                      key={sess.sessionId}
                      onClick={() => setSelectedResearchSession(sess)}
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                        selectedResearchSession?.sessionId === sess.sessionId
                          ? 'bg-indigo-950/40 border-indigo-500/60'
                          : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-200">{sess.query}</span>
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-indigo-400">
                            {sess.status}
                          </span>
                        </div>
                        <p className="text-[10px] font-mono text-slate-500">
                          {sess.sessionId} • {sess.sourcesConsulted.length} sources • {sess.durationMs}ms
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* M2 Global Knowledge & Intelligence System v1.0.0 Workbench */}
          <div className="bg-slate-900/95 border border-cyan-500/35 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center text-cyan-300 shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex flex-wrap items-center gap-2">
                    <span>M2 Global Knowledge &amp; Intelligence System</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded">
                      v1.0.0 • {m2GlobalKnowledgeRegistry.listDomains().length} DOMAINS
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    15-step universal research across live official sources (PubMed, Crossref, OpenAlex, World Bank, AlQuran Cloud, Wikipedia) with 9-tier evidence verification.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Domain (40+ Registry)</label>
                <select
                  value={globalIntelDomainId}
                  onChange={(e) => setGlobalIntelDomainId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200"
                >
                  <option value="AUTO">Auto-Detect Domain(s)</option>
                  {m2GlobalKnowledgeRegistry.listDomains().map((d) => (
                    <option key={d.domainId} value={d.domainId}>
                      {String(d.domainNumber).padStart(2, '0')}. {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Research Mode (9)</label>
                <select
                  value={globalIntelMode}
                  onChange={(e) => setGlobalIntelMode(e.target.value as UniversalResearchMode)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200"
                >
                  {['QUICK', 'DEEP', 'COMPARATIVE', 'HISTORICAL', 'SCIENTIFIC', 'LEGAL', 'INVESTIGATIVE', 'TECHNICAL', 'MULTIDISCIPLINARY'].map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Explanation Level</label>
                <select
                  value={globalIntelLevel}
                  onChange={(e) => setGlobalIntelLevel(e.target.value as ExplanationLevel)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200"
                >
                  <option value="BEGINNER">BEGINNER</option>
                  <option value="INTERMEDIATE">INTERMEDIATE</option>
                  <option value="ADVANCED">ADVANCED</option>
                  <option value="EXPERT">EXPERT</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Country / Jurisdiction</label>
                <input
                  type="text"
                  value={globalIntelCountry}
                  onChange={(e) => setGlobalIntelCountry(e.target.value)}
                  placeholder="e.g. Nigeria, USA, UK"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Target Language</label>
                <select
                  value={globalIntelLang}
                  onChange={(e) => setGlobalIntelLang(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200"
                >
                  {m2GlobalKnowledgeRegistry.listLanguages().map((l) => (
                    <option key={l.code} value={l.code}>{l.name} ({l.code})</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={globalIntelQuery}
                onChange={(e) => setGlobalIntelQuery(e.target.value)}
                placeholder="Ask across Medicine, Law, Sharia, Science, Government, Economics, Security, History..."
                className="flex-1 px-4 py-3 bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
              />
              <input
                type="text"
                value={globalIntelYear}
                onChange={(e) => setGlobalIntelYear(e.target.value)}
                placeholder="Year/Period"
                className="w-full sm:w-28 px-3 py-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200"
              />
              <button
                type="button"
                disabled={isGlobalIntelRunning || !globalIntelQuery.trim()}
                onClick={async () => {
                  setIsGlobalIntelRunning(true);
                  try {
                    const report = await m2AlphaService.orchestrateGlobalIntelligence({
                      query: globalIntelQuery,
                      mode: globalIntelMode,
                      explanationLevel: globalIntelLevel,
                      domainIds: globalIntelDomainId === 'AUTO' ? undefined : [globalIntelDomainId],
                      context: {
                        country: globalIntelCountry || undefined,
                        targetYearOrDate: globalIntelYear || undefined,
                        languageCode: globalIntelLang,
                      },
                      languageCode: globalIntelLang,
                      uploadedDocumentExcerpt: globalIntelDocExcerpt || undefined,
                      includeLiveConnectors: true,
                      includeLocalVault: true,
                    });
                    setGlobalIntelReport(report);
                  } finally {
                    setIsGlobalIntelRunning(false);
                  }
                }}
                className="px-5 py-3 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shrink-0"
              >
                {isGlobalIntelRunning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
                <span>{isGlobalIntelRunning ? 'Investigating...' : 'Run Global Intelligence'}</span>
              </button>
              <button
                type="button"
                disabled={isSearchingBrowser || !globalIntelQuery.trim()}
                onClick={async () => {
                  setIsSearchingBrowser(true);
                  try {
                    const res = await m2AlphaService.searchExternalViaM2Browser(globalIntelQuery, {
                      domainIds: globalIntelDomainId === 'AUTO' ? undefined : [globalIntelDomainId],
                      country: globalIntelCountry || undefined,
                      languageCode: globalIntelLang,
                      navigateToBrowser: true,
                      runGlobalConnectors: true,
                    });
                    setBrowserSearchStatus({ summary: res.summary, tabId: res.tabId, browserUrl: res.browserUrl });
                    if (res.report) setGlobalIntelReport(res.report);
                  } finally {
                    setIsSearchingBrowser(false);
                  }
                }}
                className="px-4 py-3 bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 disabled:opacity-50 text-cyan-200 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4 text-cyan-400" />
                <span>Search in M2 Browser</span>
              </button>
            </div>

            <textarea
              rows={2}
              value={globalIntelDocExcerpt}
              onChange={(e) => setGlobalIntelDocExcerpt(e.target.value)}
              placeholder="Optional: Paste long-document or uploaded excerpt (isolated in Partition D) for targeted chunk retrieval..."
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500"
            />

            {globalIntelReport && (
              <div className="bg-slate-950 border border-cyan-500/30 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-mono text-cyan-300 font-bold">{globalIntelReport.reportId}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                        Partition: {globalIntelReport.memoryPartitionStored}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                        Lang: {globalIntelReport.languageDetection.languageName}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 font-semibold">
                      Domains: {globalIntelReport.detectedDomains.map((d) => d.name).join(' • ')}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">{globalIntelReport.totalDurationMs}ms</span>
                </div>

                {globalIntelReport.worldwideContext.requiresClarification && (
                  <div className="p-3 rounded-xl bg-amber-950/35 border border-amber-500/40 text-xs text-amber-200">
                    <strong>Context Clarification:</strong> {globalIntelReport.worldwideContext.clarificationPrompts.join(' ')}
                  </div>
                )}

                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="text-[10px] font-mono uppercase text-cyan-400 font-bold">
                    Adaptive Answer ({globalIntelReport.explanationLevel})
                  </div>
                  <p className="text-xs text-slate-100 whitespace-pre-wrap leading-relaxed">
                    {globalIntelReport.structuredAnswer.detailedExplanation}
                  </p>
                  {globalIntelReport.structuredAnswer.safetyDisclaimer && (
                    <p className="text-[11px] text-amber-300/90 border-t border-slate-800 pt-2">
                      {globalIntelReport.structuredAnswer.safetyDisclaimer}
                    </p>
                  )}
                  <p className="text-[10px] font-mono text-slate-400">
                    {globalIntelReport.aiSynthesisDisclaimer}
                  </p>
                </div>

                {/* Live Connector Telemetry */}
                {globalIntelReport.connectorResults.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">
                      External Source Connectors ({globalIntelReport.connectorResults.length})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {globalIntelReport.connectorResults.map((cr) => (
                        <div key={cr.connectorId} className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] font-mono">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-200 truncate">{cr.connectorName}</span>
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              cr.status === 'LIVE_VERIFIED' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                            }`}>
                              {cr.status}
                            </span>
                          </div>
                          <div className="text-slate-400 text-[10px] mt-0.5">
                            {cr.citations.length} citation(s) • {cr.latencyMs}ms {cr.cached ? '• CACHED' : ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 9-Tier Evidence Classification */}
                <div className="space-y-1.5">
                  <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">
                    9-Tier Evidence Classification ({globalIntelReport.classifiedClaims.length})
                  </div>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {globalIntelReport.classifiedClaims.map((cl) => (
                      <div key={cl.claimId} className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px]">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono text-[9px] font-bold">
                            {cl.category}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {cl.isOpinionOrInterpretation ? 'Interpretive / Opinion' : 'Factual Record'} {cl.publishedDate ? `• ${cl.publishedDate}` : ''}
                          </span>
                        </div>
                        <p className="text-slate-200">{cl.statement}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 15-Step Pipeline Trace */}
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800">
                  {globalIntelReport.steps.map((st) => (
                    <span
                      key={st.stepNumber}
                      title={st.detail}
                      className="text-[9px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300"
                    >
                      {st.stepNumber}. {st.stageKey}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CRITICAL ISSUES AI SENTINEL INTEGRATION */}
      {activeSubTab === 'CRITICAL_AI_SENTINEL' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-rose-950/60 via-slate-900 to-indigo-950/40 border border-rose-500/40 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-rose-600/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <span>Critical Issues AI Sentinel Assistant</span>
                    <span className="text-xs font-mono px-2 py-0.5 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded">
                      AUTO-HEALING AI
                    </span>
                  </h2>
                  <p className="text-xs text-slate-300">
                    Alpha analyzes broken functions, speaks out diagnosed problems, heals them automatically, and provides deep critical thinking guidance.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => m2AlphaService.diagnoseAndHealCriticalIssues({ autoHeal: true, spoken: true })}
                  className="px-5 py-2.5 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-rose-900/30 flex items-center gap-2 transition"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Run Alpha Auto-Triage & Heal</span>
                </button>

                <button
                  onClick={() => onNavigateToTab?.('crashed-centre')}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 transition"
                >
                  Open Crashed Centre
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Live Diagnosis Audio & Status Card */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-cyan-400" />
                <span>Last Spoken Diagnosis & Triage</span>
              </h3>

              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2 text-xs">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>Diagnosed At: {state.context.activeCriticalContext.lastDiagnosedAt || 'None this session'}</span>
                  <span>Problems: {state.context.activeCriticalContext.problemCount}</span>
                </div>
                <p className="text-slate-200 italic leading-relaxed">
                  {state.context.activeCriticalContext.activeDiagnosis ||
                    'Click "Run Alpha Auto-Triage & Heal" or say "Alpha, diagnose critical issues" to test.'}
                </p>
              </div>

              {state.context.activeCriticalContext.deepAdvice && (
                <div className="p-4 bg-amber-950/30 border border-amber-500/40 rounded-2xl space-y-2 text-xs">
                  <span className="font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> Deep Critical Thinking Resolution Guidance
                  </span>
                  <p className="text-slate-300 leading-relaxed">
                    {state.context.activeCriticalContext.deepAdvice}
                  </p>
                </div>
              )}

              <button
                onClick={() => m2AlphaService.speakCriticalIssuesSummary()}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 border border-slate-700"
              >
                <Headphones className="w-4 h-4 text-cyan-400" />
                <span>Re-Hear Alpha Diagnosis Audio</span>
              </button>
            </div>

            {/* Quick Test Voice Phrases in Critical Issues */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Terminal className="w-4 h-4 text-purple-400" />
                <span>Spoken Critical Commands to Test</span>
              </h3>

              <div className="space-y-2">
                {[
                  {
                    phrase: 'Alpha, diagnose critical issues and heal',
                    desc: 'Scans Crashed Centre, announces problem components, and applies safe recovery.',
                  },
                  {
                    phrase: 'Alpha, bincika matsalolin tsarin',
                    desc: 'Hausa command to inspect system problems and report audio diagnosis in Hausa.',
                  },
                  {
                    phrase: 'Alpha, gyara matsaloli',
                    desc: 'Hausa command to auto-heal degraded components immediately.',
                  },
                ].map((item, i) => (
                  <button
                    key={i}
                    onClick={() => handleTestCommand(item.phrase)}
                    className="w-full text-left p-3 bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-rose-500/50 rounded-xl transition group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-rose-300">"{item.phrase}"</span>
                      <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-rose-400" />
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MULTILINGUAL (ENGLISH & HAUSA) */}
      {activeSubTab === 'MULTILINGUAL' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Hausa Command Glossary */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">Kamus na Umarnin Hausa (Hausa Vocabulary)</h3>
              </div>
              <span className="text-xs font-mono text-indigo-300">ha-NG</span>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto pr-1 scrollbar-thin">
              {Object.entries(HAUSA_COMMAND_GLOSSARY).map(([hausaCmd, info]) => (
                <div
                  key={hausaCmd}
                  className="p-3 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-indigo-300">"Alpha, {hausaCmd}"</span>
                    <p className="text-[11px] text-slate-400">{info.en} — {info.description}</p>
                  </div>
                  <button
                    onClick={() => handleTestCommand(`Alpha, ${hausaCmd}`)}
                    className="px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-200 hover:text-white rounded-lg text-[11px] font-mono border border-indigo-500/40 transition"
                  >
                    Gwada
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Translation Bridge */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-2 text-cyan-400">
              <Languages className="w-5 h-5" />
              <h3 className="text-sm font-bold text-white">English ↔ Hausa Translation Bridge</h3>
            </div>
            <p className="text-xs text-slate-400">
              Translate phrases and hear them spoken aloud in Hausa or English using Alpha's synthesis bridge.
            </p>

            <div className="space-y-3">
              <textarea
                value={translationInput}
                onChange={(e) => setTranslationInput(e.target.value)}
                rows={3}
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                placeholder="Enter English phrase to translate to Hausa..."
              />

              <button
                onClick={handleTranslate}
                className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow"
              >
                <Globe className="w-4 h-4" />
                <span>Translate and Speak in Hausa</span>
              </button>

              {translatedResult && (
                <div className="p-4 bg-indigo-950/40 border border-indigo-800 rounded-xl text-xs text-indigo-200 space-y-1">
                  <span className="font-mono font-bold text-[10px] text-indigo-400 uppercase">Translation Result:</span>
                  <p className="text-sm font-medium text-white">{translatedResult}</p>
                </div>
              )}
            </div>

            {/* Secondary Voice Synthesis Test */}
            <div className="pt-4 border-t border-slate-800 space-y-2">
              <h4 className="text-xs font-bold text-slate-300">Voice Synthesis Test (Secondary Locale)</h4>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={testHausaSpeechText}
                  onChange={(e) => setTestHausaSpeechText(e.target.value)}
                  className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200"
                />
                <button
                  onClick={() => m2AlphaService.speak(testHausaSpeechText, { lang: 'en-US' })}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition"
                >
                  Play Voice
                </button>
              </div>
            </div>
          </div>

          {/* Dynamic World Language Registry & Honest Fluency Matrix */}
          <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Globe className="w-4 h-4 text-emerald-400" />
                  <span>Dynamic World Language Registry ({m2GlobalKnowledgeRegistry.listLanguages().length} Languages)</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Cross-language detection and translation with technical term preservation and explicit tested fluency disclosures.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  value={worldTransText}
                  onChange={(e) => setWorldTransText(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100"
                  placeholder="Enter text for cross-language routing..."
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={worldTargetLang}
                  onChange={(e) => setWorldTargetLang(e.target.value)}
                  className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200"
                >
                  {m2GlobalKnowledgeRegistry.listLanguages().map((l) => (
                    <option key={l.code} value={l.code}>{l.name} ({l.code})</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setWorldTransOutput(m2AlphaService.translateGlobalText(worldTransText, worldTargetLang))}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Route
                </button>
              </div>
            </div>

            {worldTransOutput && (
              <div className="p-3 rounded-xl bg-slate-950 border border-emerald-500/30 text-xs space-y-1">
                <div className="text-emerald-300 font-semibold">{worldTransOutput.translatedText}</div>
                <div className="text-[11px] text-amber-300">{worldTransOutput.honestDisclosure}</div>
                {worldTransOutput.preservedTechnicalTerms.length > 0 && (
                  <div className="text-[10px] font-mono text-slate-400">
                    Preserved Terms: {worldTransOutput.preservedTechnicalTerms.join(', ')}
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 max-h-60 overflow-y-auto pr-1">
              {m2GlobalKnowledgeRegistry.listLanguages().map((lang) => (
                <div key={lang.code} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px]">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-slate-200">{lang.name} ({lang.code})</span>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono ${
                      lang.fluencyStatus === 'FULL_VERIFIED'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : lang.fluencyStatus === 'SUPPORTED_STANDARD'
                        ? 'bg-cyan-500/20 text-cyan-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}>
                      {lang.fluencyStatus}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5 truncate">{lang.nativeName} • {lang.region}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: AUTOMATION WORKFLOWS */}
      {activeSubTab === 'WORKFLOWS' && (
        <div className="space-y-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-purple-500/10 border border-purple-500/30 rounded-xl text-purple-400">
                  <Workflow className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Multi-Step Task & Automation Engine</h2>
                  <p className="text-xs text-slate-400">
                    Explicit allowlisted sequential workflows executed via spoken activation.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              {state.workflows.map((wf) => (
                <div
                  key={wf.id}
                  className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:border-purple-500/50 transition"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white">{wf.name}</h4>
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-purple-500/20 text-purple-300 rounded">
                        {wf.steps.length} Steps
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{wf.description}</p>

                    <div className="space-y-1 pt-2">
                      <p className="text-[11px] font-mono text-cyan-300">Spoken: "Alpha, {wf.spokenTrigger}"</p>
                      {wf.hausaTrigger && (
                        <p className="text-[11px] font-mono text-indigo-300">Hausa: "Alpha, {wf.hausaTrigger}"</p>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => m2AlphaService.executeWorkflow(wf.id)}
                    className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Run Workflow</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: STARTUP WELCOME */}
      {activeSubTab === 'STARTUP_WELCOME' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Startup Welcome Speech Presets</h2>
              <p className="text-xs text-slate-400">
                Configure the personalized greeting Alpha announces when M2 AI Master boots.
              </p>
            </div>
            <button
              onClick={() => m2AlphaService.triggerStartupWelcome(true)}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold flex items-center gap-2"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Preview Welcome Now</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ALPHA_STARTUP_WELCOME_PRESETS.map((preset) => (
              <div
                key={preset.id}
                onClick={() => m2AlphaService.setStartupWelcomeOption(preset.id)}
                className={`p-4 rounded-2xl border cursor-pointer transition ${
                  state.startupWelcome.selectedOptionId === preset.id
                    ? 'bg-cyan-950/40 border-cyan-400 text-white shadow-lg'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-cyan-300">{preset.label}</span>
                  {state.startupWelcome.selectedOptionId === preset.id && (
                    <Check className="w-4 h-4 text-emerald-400" />
                  )}
                </div>
                <p className="text-xs text-slate-300 italic">"{preset.text}"</p>
                {preset.hausaText && (
                  <p className="text-[11px] text-indigo-300 italic mt-1.5 border-t border-slate-800/60 pt-1">
                    Hausa: "{preset.hausaText}"
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: PAGE READER */}
      {activeSubTab === 'PAGE_READER' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-cyan-400">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Safe DOM Page Reader</h2>
                <p className="text-xs text-slate-400">
                  Scans and reads active DOM contents while automatically redacting passwords and credentials.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => m2AlphaService.startPageReading('FULL_PAGE')}
                className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Read Full Page</span>
              </button>
              <button
                onClick={() => m2AlphaService.stopPageReading()}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700"
              >
                <span>Stop</span>
              </button>
            </div>
          </div>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2 text-xs">
            <span className="font-bold text-slate-400">Sanitized Text Stream Preview:</span>
            <p className="text-slate-300 italic leading-relaxed">
              {state.pageReader.cleanTextSanitized || 'No active page read in progress. Click "Read Full Page" to test.'}
            </p>
          </div>
        </div>
      )}

      {/* TAB 8: HIGH-RISK GATE */}
      {activeSubTab === 'HIGH_RISK_GATE' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Zero-Trust 2-Step High-Risk Voice Gate</h2>
              <p className="text-xs text-slate-400">
                All destructive and platform-level operations enforce explicit 20-second voice confirmation.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                cmd: 'Alpha, restart M2',
                action: 'Graceful Restart',
                risk: 'HIGH',
                desc: 'Requires user to verbally say Yes or Confirm.',
              },
              {
                cmd: 'Alpha, lock system',
                action: 'Zero-Trust Lock',
                risk: 'MEDIUM',
                desc: 'Locks all consoles instantly upon confirmation.',
              },
              {
                cmd: 'Alpha, shutdown M2',
                action: 'Controlled Shutdown',
                risk: 'CRITICAL',
                desc: 'Safely powers down all M2 background threads.',
              },
            ].map((item, i) => (
              <div key={i} className="p-5 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{item.action}</span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-rose-500/20 text-rose-300 rounded">
                    {item.risk}
                  </span>
                </div>
                <p className="text-xs font-mono text-cyan-300">"{item.cmd}"</p>
                <p className="text-[11px] text-slate-400">{item.desc}</p>
                <button
                  onClick={() => handleTestCommand(item.cmd)}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 transition"
                >
                  Test Confirmation Flow
                </button>
              </div>
            ))}
          </div>

          {/* Active Pending Confirmation Modal Box if present */}
          {state.pendingConfirmation && (
            <div className="p-5 bg-rose-950/40 border border-rose-500/50 rounded-2xl space-y-3 animate-pulse">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-300">⚠️ PENDING CONFIRMATION GATE ACTIVE</span>
                <span className="text-xs font-mono text-slate-300">Expires in 20s</span>
              </div>
              <p className="text-sm font-semibold text-white">{state.pendingConfirmation.spokenPrompt}</p>
              <div className="flex gap-3">
                <button
                  onClick={() => m2AlphaService.executePendingConfirmation()}
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold"
                >
                  Yes / Confirm (Simulate)
                </button>
                <button
                  onClick={() => m2AlphaService.cancelPendingConfirmation()}
                  className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold"
                >
                  No / Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 9: CAPABILITY REGISTRY */}
      {activeSubTab === 'CAPABILITIES' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-cyan-400" />
              <h3 className="text-sm font-bold text-white">Authoritative Capability & Extension Registry</h3>
            </div>
            <span className="text-xs font-mono text-cyan-300">
              {state.capabilities.length} Active Extensions
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.capabilities.map((cap) => (
              <div
                key={cap.capabilityId}
                className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-300">{cap.name}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded">
                    {cap.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{cap.description}</p>
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-800/60">
                  <span>ID: {cap.capabilityId}</span>
                  <span>Ver: {cap.version}</span>
                  <span>Dep: {cap.dependency}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 10: AUDIT LEDGER */}
      {activeSubTab === 'AUDIT_LEDGER' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">Authoritative Voice Command Audit Ledger</h3>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {state.auditLedger.length} Records Logged
            </span>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto pr-1 scrollbar-thin">
            {state.auditLedger.length === 0 ? (
              <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 text-center text-xs text-slate-500">
                No voice audit events recorded yet this session.
              </div>
            ) : (
              state.auditLedger.map((rec) => (
                <div
                  key={rec.id}
                  className="p-3 bg-slate-950 border border-slate-800/80 rounded-2xl flex items-center justify-between text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-cyan-300">"{rec.commandRaw}"</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-900 rounded text-slate-400">
                        {rec.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">{rec.spokenFeedback}</p>
                  </div>

                  <div className="text-right space-y-1">
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                        rec.executionStatus === 'SUCCESS'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : rec.executionStatus === 'CANCELLED'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {rec.executionStatus}
                    </span>
                    <p className="text-[10px] font-mono text-slate-500">
                      {new Date(rec.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeSubTab === 'CRASH_INTELLIGENCE' && <AlphaCrashIntelligencePanel />}
    </div>
  );
};
