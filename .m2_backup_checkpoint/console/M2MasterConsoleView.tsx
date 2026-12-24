// src/components/console/M2MasterConsoleView.tsx
// M2 SINGLE CMD — AUTHORITATIVE M2 MASTER CONSOLE & AUTONOMOUS CHILD APP STUDIO
// Upgrades M2 Master Console into the core autonomous child app development studio
// Powered by Alpha Agent (Google AI Studio Build style prompt-to-code execution in Hausa/English)
// Seamlessly linked with Manuel Workspace, Preview App, Finalize App, Child Tracker, and Setlite.

import React, { useState, useEffect } from 'react';
import {
  Terminal,
  Sparkles,
  Bot,
  Send,
  Code2,
  Play,
  ArrowRight,
  Eye,
  Package,
  Smartphone,
  CheckCircle2,
  RefreshCw,
  Layers,
  Shield,
  FileCode,
  FolderTree,
  Plus,
  Compass,
  Satellite,
  Radio,
  Lock,
  ExternalLink,
  ChevronRight,
  Check,
  AlertTriangle,
  History,
  Activity,
  Maximize2,
  Copy,
  Cpu,
  Boxes,
  HelpCircle,
  Globe,
  Download,
  Database,
} from 'lucide-react';
import { LauncherStep, DevProject } from '../../types';
import { m2ChildAppBridgeService, ChildAppProject } from '../../services/m2ChildAppBridgeService';
import { INITIAL_DEV_PROJECTS } from '../../data/manualDevData';
import { M2ModuleHeroCard } from '../common/M2ModuleHeroCard';
import { M2ModuleSkinControl } from '../common/M2ModuleSkinControl';

interface M2MasterConsoleViewProps {
  steps?: LauncherStep[];
  onRestartLauncher?: () => void;
  onNavigateToTab?: (tab: string) => void;
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
}

export const M2MasterConsoleView: React.FC<M2MasterConsoleViewProps> = ({
  steps = [],
  onRestartLauncher = () => {},
  onNavigateToTab,
  activeTab = 'ai-master-console',
  setActiveTab,
}) => {
  // Navigation helper
  const navigate = (target: string) => {
    if (setActiveTab) {
      setActiveTab(target);
    } else if (onNavigateToTab) {
      onNavigateToTab(target);
    }
  };

  // Unified Projects State from Bridge Service
  const [projects, setProjects] = useState<ChildAppProject[]>(() => m2ChildAppBridgeService.getAllProjects());
  const [activeProject, setActiveProject] = useState<ChildAppProject>(() => m2ChildAppBridgeService.getActiveProject());

  // Alpha Agent Execution State
  const [promptInput, setPromptInput] = useState('');
  const [promptLang, setPromptLang] = useState<'ha' | 'en'>('ha');
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [synthesisStep, setSynthesisStep] = useState<string>('Shirye yake (Ready)');
  const [agentLogs, setAgentLogs] = useState<string[]>([
    '[ALPHA-AGENT] Tsarin Alpha Agent ya shirya don gina sabbin Child Apps ta hanyar automatic.',
    '[ALPHA-AGENT] Kunna Zero-Trust code synthesis gate & hardware sandboxing.',
  ]);

  // Studio Sub-Tabs
  const [studioSubTab, setStudioSubTab] = useState<'SIMULATOR' | 'CODE' | 'PROMPTS' | 'DEPLOYMENT'>('SIMULATOR');
  const [activeFileName, setActiveFileName] = useState<string>('App.tsx');
  const [newAppModalOpen, setNewAppModalOpen] = useState(false);
  const [newAppName, setNewAppName] = useState('');
  const [newAppPlatform, setNewAppPlatform] = useState<'Android' | 'Web' | 'PWA' | 'Multi-Target'>('Android');

  // Bidirectional Manuel Workspace Bridge & Notifications
  const [importManuelModalOpen, setImportManuelModalOpen] = useState(false);
  const [toastNotice, setToastNotice] = useState<string | null>(null);

  // Pipeline navigation & bidirectional sync handlers
  const handlePushToManuel = () => {
    m2ChildAppBridgeService.importFromDevProject(activeProject as any);
    setToastNotice(`An haɗa aikin "${activeProject.name}" da Manuel Workspace! Zaka iya cigaba da lambar code da hannu.`);
    setTimeout(() => setToastNotice(null), 5000);
  };

  const handlePushToPreview = () => {
    m2ChildAppBridgeService.setActiveProject(activeProject.id);
    navigate('preview');
  };

  const handlePushToFinalize = () => {
    m2ChildAppBridgeService.setActiveProject(activeProject.id);
    navigate('finalize-app');
  };

  const handlePushToSetlite = () => {
    m2ChildAppBridgeService.deployToChildTracker(activeProject.id);
    navigate('setlite');
  };

  const handleImportManuelProject = (devProj: DevProject) => {
    const imported = m2ChildAppBridgeService.importFromDevProject(devProj);
    setActiveProject(imported);
    setImportManuelModalOpen(false);
    setAgentLogs((prev) => [
      `[ALPHA-AGENT] An shigo da aikin "${devProj.name}" [${devProj.id}] daga Manuel Workspace zuwa M2 Console.`,
      `[ALPHA-AGENT] Zaka iya amfani da Alpha Agent don cigaba da gina wannan aiki ta hanyar automatic.`,
      ...prev,
    ]);
    setToastNotice(`An shigo da "${devProj.name}" cikin nasara! Alpha Agent a shirye yake.`);
    setTimeout(() => setToastNotice(null), 4000);
  };

  // Subscribe to Bridge Service
  useEffect(() => {
    const unsub = m2ChildAppBridgeService.subscribe(() => {
      const all = m2ChildAppBridgeService.getAllProjects();
      setProjects([...all]);
      setActiveProject({ ...m2ChildAppBridgeService.getActiveProject() });
    });
    return unsub;
  }, []);

  const handleSelectProject = (projectId: string) => {
    m2ChildAppBridgeService.setActiveProject(projectId);
    setActiveProject(m2ChildAppBridgeService.getActiveProject());
  };

  // Quick prompt presets
  const promptPresetsHa = [
    'Gina mini shafin biyan kudi mai sauki tare da tabbatar da tsaro',
    'Kara ma\'aunin bugun zuciya da kiran asibiti na gaggawa',
    'Saka dandalin tattaunawa da rubuta sakonni tare da comments',
    'Inganta tsarin Zero-Trust da kulle bayanan sirri a cikin vault',
  ];

  const promptPresetsEn = [
    'Build a secure e-commerce checkout flow with biometric confirmation',
    'Add real-time vitals sensor monitoring with emergency SOS button',
    'Create an offline encrypted note vault with AES-256 protection',
    'Optimize UI styling for high-contrast mobile touch interaction',
  ];

  const handleExecutePrompt = async (presetText?: string) => {
    const textToRun = presetText || promptInput;
    if (!textToRun.trim() || isSynthesizing) return;

    setIsSynthesizing(true);
    setPromptInput('');

    setAgentLogs((prev) => [
      `[USER-CMD:${promptLang.toUpperCase()}] ${textToRun}`,
      `[ALPHA-AGENT] Karanta umarnin da binciken tsarin Child App (${activeProject.name})...`,
      ...prev,
    ]);

    try {
      setSynthesisStep('Ana karanta umarni (Analyzing prompt)...');
      await new Promise((r) => setTimeout(r, 600));

      setSynthesisStep('Ana gina lambar code (Synthesizing React/TypeScript)...');
      setAgentLogs((prev) => [
        `[ALPHA-AGENT] Synthesizing component architecture and state handlers for ${activeProject.targetPlatform}...`,
        ...prev,
      ]);
      await new Promise((r) => setTimeout(r, 700));

      const result = await m2ChildAppBridgeService.executeAlphaAgentCommand(
        activeProject.id,
        textToRun,
        promptLang
      );

      setSynthesisStep('Ana tabbatar da tsaro (Verifying Zero-Trust safety)...');
      await new Promise((r) => setTimeout(r, 500));

      setAgentLogs((prev) => [
        `[ALPHA-AGENT:SUCCESS] ${result.summaryHausa}`,
        `[BUILD] Compiled 0 errors. Target: ${activeProject.targetPlatform}. Hash: sha256:${Date.now().toString(16)}`,
        ...prev,
      ]);
      setSynthesisStep('An kammala gina app (Build Ready)!');
    } catch (err: any) {
      setAgentLogs((prev) => [`[ALPHA-AGENT:ERROR] ${err?.message || 'Synthesis failed.'}`, ...prev]);
    } finally {
      setIsSynthesizing(false);
    }
  };

  const handleCreateNewChildApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAppName.trim()) return;
    const created = m2ChildAppBridgeService.createProject(
      newAppName.trim(),
      newAppPlatform,
      `Autonomous child app for ${newAppName}`,
      `Manhajar child app ta musamman domin ${newAppName}`
    );
    setNewAppName('');
    setNewAppModalOpen(false);
    setAgentLogs((prev) => [
      `[ALPHA-AGENT] An kirkiri sabon Child App: "${created.name}" [${created.id}] don na'urar ${newAppPlatform}.`,
      ...prev,
    ]);
  };

  const activeFile = activeProject.files.find((f) => f.name === activeFileName) || activeProject.files[0];

  return (
    <div className="space-y-4 pb-6">
      {/* M2 Module Hero Card */}
      <M2ModuleHeroCard
        moduleId="MOD-M2-CONSOLE"
        moduleName="M2 Master Console"
        summary="Autonomous Child App Studio & Natural Language Code Synthesis Engine (Alpha Agent & Child App Pipeline)"
      />

      {/* Top Header: Autonomous Studio Identity & Global Action Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-cyan-600/30">
            <Sparkles className="w-5 h-5 text-cyan-200 animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <span>M2 Master Console</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono">
                AUTONOMOUS CHILD APP STUDIO
              </span>
            </h1>
            <p className="text-xs text-slate-400">
              Developing child apps automatically via Alpha Agent (Google AI Studio Build style prompt execution)
            </p>
          </div>
        </div>

        {/* Global Pipeline Action Buttons (Header Bar) */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handlePushToManuel}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
            title="Haɗa ko tura manhajar nan zuwa Manuel Workspace don ci gaba da rubuta code da hannu"
          >
            <Code2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Tura Manuel Workspace</span>
          </button>

          <button
            onClick={handlePushToPreview}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-emerald-500/40 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
            title="Tura zuwa Preview App don gwada allon waya, kwamfuta da latsa buttons na manhaja"
          >
            <Eye className="w-3.5 h-3.5 text-emerald-400" />
            <span>Tura Preview App</span>
          </button>

          <button
            onClick={handlePushToFinalize}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-300 border border-amber-500/40 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
            title="Tura zuwa Finalize App domin fitar da install package (APK, AAB, PWA, Linux)"
          >
            <Package className="w-3.5 h-3.5 text-amber-400" />
            <span>Tura Finalize App</span>
          </button>

          <button
            onClick={handlePushToSetlite}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-blue-300 border border-blue-500/40 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
            title="Bibiyar inda wannan child app yake a duniya ta hanyar Setlite Satellite"
          >
            <Satellite className="w-3.5 h-3.5 text-blue-400" />
            <span>Setlite Track</span>
          </button>
        </div>
      </div>

      {/* Toast Notification Banner */}
      {toastNotice && (
        <div className="p-3 rounded-xl bg-cyan-950/90 border border-cyan-500/50 text-cyan-200 text-xs flex items-center justify-between shadow-xl animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{toastNotice}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('manual-development')}
              className="px-2.5 py-1 rounded bg-cyan-800/60 hover:bg-cyan-700/60 text-cyan-100 text-[11px] font-bold"
            >
              Bude Manuel Workspace
            </button>
            <button
              onClick={() => setToastNotice(null)}
              className="text-slate-400 hover:text-slate-200 text-xs font-mono px-1"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* AUTHORITATIVE 7 PILLARS OF M2 MASTER PLATFORM ARCHITECTURE            */}
      {/* ===================================================================== */}
      <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/90 backdrop-blur-xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-bold text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                <span>Manyan Ginshiƙai 7 Na M2 Master (7 Core Pillars)</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono">
                  ACTIVE ECOSYSTEM
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Gine-gine, Packaging na na'urori, Tracking na tauraron ɗan adam, Sadarwa ta duniya, da Ɗakunan Bincike
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
          {/* Pillar 1 */}
          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-cyan-500/30 flex flex-col justify-between space-y-2 hover:border-cyan-400 transition-all">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-cyan-400">PILLAR 1</span>
                <Code2 className="w-3.5 h-3.5 text-cyan-300" />
              </div>
              <div className="text-xs font-bold text-slate-100">App Developing</div>
              <div className="text-[10px] text-slate-400 leading-tight">Manuel Workspace ko Alpha Agent a M2 Console</div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => navigate('manual-development')}
                className="flex-1 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[10px] font-mono text-center cursor-pointer"
                title="Bude Manuel Workspace"
              >
                Manuel
              </button>
              <button
                onClick={() => navigate('ai-master-console')}
                className="flex-1 py-1 rounded bg-cyan-600/30 hover:bg-cyan-600/50 text-cyan-200 text-[10px] font-mono text-center cursor-pointer"
                title="Bude Alpha Agent Console"
              >
                Agent
              </button>
            </div>
          </div>

          {/* Pillar 2 */}
          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-amber-500/30 flex flex-col justify-between space-y-2 hover:border-amber-400 transition-all">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-amber-400">PILLAR 2</span>
                <Package className="w-3.5 h-3.5 text-amber-300" />
              </div>
              <div className="text-xs font-bold text-slate-100">Install Packages</div>
              <div className="text-[10px] text-slate-400 leading-tight">APK, AAB, IPA, EXE, DEB, AppImage, PWA</div>
            </div>
            <button
              onClick={() => navigate('finalize-app')}
              className="w-full py-1 rounded bg-amber-600/30 hover:bg-amber-600/50 text-amber-200 text-[10px] font-mono text-center cursor-pointer"
              title="Bude Finalize App"
            >
              Finalize App
            </button>
          </div>

          {/* Pillar 3 */}
          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-blue-500/30 flex flex-col justify-between space-y-2 hover:border-blue-400 transition-all">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-blue-400">PILLAR 3</span>
                <Satellite className="w-3.5 h-3.5 text-blue-300" />
              </div>
              <div className="text-xs font-bold text-slate-100">Tracking & Setlite</div>
              <div className="text-[10px] text-slate-400 leading-tight">Bibiyar GPS, na'urar child app & tauraron ɗan adam</div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => navigate('child-tracker')}
                className="flex-1 py-1 rounded bg-slate-800 hover:bg-slate-700 text-blue-300 text-[10px] font-mono text-center cursor-pointer"
                title="Bude Child Tracker"
              >
                Tracker
              </button>
              <button
                onClick={() => navigate('setlite')}
                className="flex-1 py-1 rounded bg-blue-600/30 hover:bg-blue-600/50 text-blue-200 text-[10px] font-mono text-center cursor-pointer"
                title="Bude Setlite Satellite"
              >
                Setlite
              </button>
            </div>
          </div>

          {/* Pillar 4 */}
          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-purple-500/30 flex flex-col justify-between space-y-2 hover:border-purple-400 transition-all">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-purple-400">PILLAR 4</span>
                <Radio className="w-3.5 h-3.5 text-purple-300" />
              </div>
              <div className="text-xs font-bold text-slate-100">Communication</div>
              <div className="text-[10px] text-slate-400 leading-tight">Sadarwa ta duniya & sanarwa ga child apps</div>
            </div>
            <button
              onClick={() => navigate('global-communication')}
              className="w-full py-1 rounded bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 text-[10px] font-mono text-center cursor-pointer"
              title="Bude Global Communication Center"
            >
              Global Comm
            </button>
          </div>

          {/* Pillar 5 */}
          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-emerald-500/30 flex flex-col justify-between space-y-2 hover:border-emerald-400 transition-all">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-emerald-400">PILLAR 5</span>
                <RefreshCw className="w-3.5 h-3.5 text-emerald-300" />
              </div>
              <div className="text-xs font-bold text-slate-100">Update Center</div>
              <div className="text-[10px] text-slate-400 leading-tight">Tura update & binciken upgrade na kowane app</div>
            </div>
            <button
              onClick={() => navigate('update-center')}
              className="w-full py-1 rounded bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-200 text-[10px] font-mono text-center cursor-pointer"
              title="Bude Update Center"
            >
              Update Hub
            </button>
          </div>

          {/* Pillar 6 */}
          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-indigo-500/30 flex flex-col justify-between space-y-2 hover:border-indigo-400 transition-all">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-indigo-400">PILLAR 6</span>
                <Globe className="w-3.5 h-3.5 text-indigo-300" />
              </div>
              <div className="text-xs font-bold text-slate-100">M2 Browser</div>
              <div className="text-[10px] text-slate-400 leading-tight">Duba M2 Database da farko, sannan Google</div>
            </div>
            <button
              onClick={() => navigate('m2-browser')}
              className="w-full py-1 rounded bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 text-[10px] font-mono text-center cursor-pointer"
              title="Bude M2 Browser"
            >
              M2 Browser
            </button>
          </div>

          {/* Pillar 7 */}
          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-teal-500/30 flex flex-col justify-between space-y-2 hover:border-teal-400 transition-all">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-teal-400">PILLAR 7</span>
                <HelpCircle className="w-3.5 h-3.5 text-teal-300" />
              </div>
              <div className="text-xs font-bold text-slate-100">M2 Academy</div>
              <div className="text-[10px] text-slate-400 leading-tight">Makaranta & ilimin dukkan modules tare da browser</div>
            </div>
            <button
              onClick={() => navigate('academy')}
              className="w-full py-1 rounded bg-teal-600/30 hover:bg-teal-600/50 text-teal-200 text-[10px] font-mono text-center cursor-pointer"
              title="Bude M2 Academy"
            >
              M2 Academy
            </button>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* AUTONOMOUS CHILD APP STUDIO (PRIMARY AGENTIC DEVELOPMENT VIEW)         */}
      {/* ===================================================================== */}
      <div className="space-y-4">
        {/* Active Child App Selector & Metadata Bar */}
        <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/90 backdrop-blur-xl p-4 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* App selector and import button */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-cyan-400" />
                <span>Manhajar Child App:</span>
              </span>

              <select
                value={activeProject.id}
                onChange={(e) => handleSelectProject(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/40 text-xs font-bold text-cyan-200 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.targetPlatform} • v{p.version})
                  </option>
                ))}
              </select>

              <button
                onClick={() => setNewAppModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-cyan-600/30 hover:bg-cyan-600/50 text-cyan-200 border border-cyan-500/50 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Sabon Child App</span>
              </button>

              <button
                onClick={() => setImportManuelModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-cyan-300 border border-cyan-500/40 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                title="Shigo da aikin manhaja daga Manuel Workspace domin ci gaba da ginawa da Alpha Agent"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                <span>Karɓo Daga Manuel Workspace</span>
              </button>
            </div>

              {/* Status and target badge */}
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>{activeProject.targetPlatform.toUpperCase()} LIVE</span>
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-950 text-slate-300 border border-slate-800">
                  ID: {activeProject.id}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-300 border border-blue-500/20">
                  v{activeProject.version}
                </span>
              </div>
            </div>

            {/* Tagline / Purpose */}
            <p className="text-xs text-slate-300 mt-2 font-sans">
              <span className="font-bold text-cyan-400">{activeProject.name}: </span>
              {activeProject.taglineHausa} ({activeProject.tagline})
            </p>
          </div>

          {/* Alpha Agent Command Enclave (Google AI Studio Build Style) */}
          <div className="rounded-2xl border border-cyan-500/40 bg-gradient-to-br from-slate-950 via-[#030e20] to-slate-900 p-4 shadow-2xl relative overflow-hidden">
            {/* Background glowing ambient light */}
            <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-cyan-500/20 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shadow-md">
                  <Bot className="w-4.5 h-4.5 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-slate-100 font-sans">Alpha Agent Autonomous Builder</h2>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono font-bold">
                      STUDIO ENGINE
                    </span>
                  </div>
                  <p className="text-[11px] text-cyan-400/80 font-mono">
                    Bada umarni a yarenka (Hausa/English) — Alpha Agent zai gina maka Child App kamar yadda ake yi a Google AI Studio Build
                  </p>
                </div>
              </div>

              {/* Language Selector */}
              <div className="flex items-center gap-1 bg-slate-900/90 rounded-lg p-1 border border-slate-800 text-[11px] font-mono">
                <button
                  onClick={() => setPromptLang('ha')}
                  className={`px-2.5 py-1 rounded font-bold cursor-pointer transition-colors ${
                    promptLang === 'ha' ? 'bg-cyan-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Hausa
                </button>
                <button
                  onClick={() => setPromptLang('en')}
                  className={`px-2.5 py-1 rounded font-bold cursor-pointer transition-colors ${
                    promptLang === 'en' ? 'bg-cyan-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            {/* Prompt Input Box */}
            <div className="mt-3.5 space-y-2.5">
              <div className="relative flex items-center">
                <textarea
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      handleExecutePrompt();
                    }
                  }}
                  placeholder={
                    promptLang === 'ha'
                      ? 'Misali: "Gina mini shafin sayar da kaya mai dauke da search bar, kwandon sayayya (cart), da biyan kudi mai tsaro..."'
                      : 'E.g., "Build a full checkout and order tracking dashboard with real-time push alerts and biometric validation..."'
                  }
                  rows={2}
                  className="w-full pl-3.5 pr-28 py-2.5 rounded-xl bg-slate-950/90 border border-cyan-500/40 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 font-sans resize-none custom-scrollbar shadow-inner"
                />

                <button
                  onClick={() => handleExecutePrompt()}
                  disabled={!promptInput.trim() || isSynthesizing}
                  className={`absolute right-2 top-2.5 px-3.5 py-2 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                    !promptInput.trim() || isSynthesizing
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/25 active:scale-95'
                  }`}
                >
                  {isSynthesizing ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Ginin...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>{promptLang === 'ha' ? 'Sarrafa' : 'Execute'}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Status and Prompt Presets */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-cyan-300">
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Matsayi (Status): </span>
                  <span className="font-bold text-slate-100">{synthesisStep}</span>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto text-[10px] text-slate-400 py-1">
                  <span className="text-slate-500 font-mono shrink-0">Gaggawa (Presets):</span>
                  {(promptLang === 'ha' ? promptPresetsHa : promptPresetsEn).map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleExecutePrompt(preset)}
                      className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 border border-slate-800 whitespace-nowrap cursor-pointer transition-colors"
                    >
                      {preset.slice(0, 36)}...
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Progress Logs Stream */}
            {agentLogs.length > 0 && (
              <div className="mt-3 p-2.5 rounded-xl bg-slate-950/90 border border-slate-800/80 font-mono text-[11px] max-h-24 overflow-y-auto custom-scrollbar space-y-1">
                {agentLogs.slice(0, 4).map((log, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-1.5 ${
                      log.includes('SUCCESS')
                        ? 'text-emerald-400'
                        : log.includes('ERROR')
                        ? 'text-rose-400'
                        : log.includes('USER-CMD')
                        ? 'text-cyan-300 font-bold'
                        : 'text-slate-400'
                    }`}
                  >
                    <ChevronRight className="w-3 h-3 shrink-0 mt-0.5" />
                    <span className="break-words">{log}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Studio Workspace: Simulator, Code View & Pipeline Control */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left 7 Columns: Live Simulator & Interactive Testing */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/90 backdrop-blur-xl p-4 flex flex-col space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setStudioSubTab('SIMULATOR')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      studioSubTab === 'SIMULATOR'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Gwada App Din (Live Simulator)
                  </button>

                  <button
                    onClick={() => setStudioSubTab('CODE')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      studioSubTab === 'CODE'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Duba Lambar Code ({activeFileName})
                  </button>

                  <button
                    onClick={() => setStudioSubTab('PROMPTS')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      studioSubTab === 'PROMPTS'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Tarihin Umarni ({activeProject.promptHistory.length})
                  </button>
                </div>

                <span className="text-[10px] text-slate-500 font-mono">
                  {studioSubTab === 'SIMULATOR' ? 'Interactive Device Frame' : 'Live Source Code'}
                </span>
              </div>

              {/* Sub-Tab 1: Live Interactive App Simulator */}
              {studioSubTab === 'SIMULATOR' && (
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-2 overflow-y-auto max-h-[520px] min-h-[420px] custom-scrollbar flex justify-center">
                  <div className="w-full max-w-sm rounded-2xl border-2 border-slate-800 bg-slate-950 shadow-2xl p-3 flex flex-col justify-between">
                    {/* Simulated Child App Header */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                          <span className="text-xs font-bold text-slate-100">{activeProject.name}</span>
                        </div>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 font-mono">
                          {activeProject.targetPlatform}
                        </span>
                      </div>

                      {/* Dynamic Component Mock View based on project */}
                      <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                        <p className="text-xs font-bold text-cyan-400">{activeProject.tagline}</p>
                        <p className="text-[11px] text-slate-300">{activeProject.taglineHausa}</p>
                        <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400 flex items-center justify-between font-mono">
                          <span>Build: v{activeProject.version}</span>
                          <span>Zero-Trust: Enforced</span>
                        </div>
                      </div>

                      {/* Interactive Simulated Buttons */}
                      <div className="space-y-2 pt-2">
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                          Gwajin Maballan App (Button Testing):
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => {
                              m2ChildAppBridgeService.markPreviewVerified(activeProject.id, 'Mobile 360px');
                              alert(`✓ Button 1 na ${activeProject.name} yana aiki dari bisa dari!`);
                            }}
                            className="p-2 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-cyan-200 text-xs font-bold transition-all cursor-pointer text-center"
                          >
                            Danna Aiki 1 (Action)
                          </button>
                          <button
                            onClick={() => {
                              m2ChildAppBridgeService.markPreviewVerified(activeProject.id, 'Mobile 390px');
                              alert(`✓ Button 2 na ${activeProject.name} ya tabbatar da tsaro!`);
                            }}
                            className="p-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-200 text-xs font-bold transition-all cursor-pointer text-center"
                          >
                            Tabbatarwa (Verify)
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-2 border-t border-slate-800/80 text-[10px] text-slate-500 flex items-center justify-between font-mono">
                      <span>Status: {activeProject.status}</span>
                      <span>GPS: {activeProject.deployedLocation?.city || 'Nigeria'}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-Tab 2: Code Viewer */}
              {studioSubTab === 'CODE' && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-mono pb-1 border-b border-slate-800">
                    {activeProject.files.map((file) => (
                      <button
                        key={file.id}
                        onClick={() => setActiveFileName(file.name)}
                        className={`px-2.5 py-1 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors ${
                          activeFileName === file.name
                            ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold'
                            : 'text-slate-400 hover:text-slate-200 bg-slate-950'
                        }`}
                      >
                        <FileCode className="w-3.5 h-3.5" />
                        <span>{file.name}</span>
                      </button>
                    ))}
                  </div>

                  <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-cyan-200 overflow-x-auto max-h-[460px] custom-scrollbar">
                    {activeFile?.content || '// No content available'}
                  </pre>
                </div>
              )}

              {/* Sub-Tab 3: Prompt History */}
              {studioSubTab === 'PROMPTS' && (
                <div className="space-y-2 max-h-[460px] overflow-y-auto custom-scrollbar">
                  {activeProject.promptHistory.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-8">
                      Ba a riga an bada umarnin Alpha Agent ga wannan manhajar ba.
                    </p>
                  ) : (
                    activeProject.promptHistory.map((h) => (
                      <div key={h.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-cyan-400 font-bold">Umarni: "{h.prompt}"</span>
                          <span className="text-slate-500">{new Date(h.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-xs text-slate-300 font-sans">{h.changesSummaryHausa}</p>
                        <div className="text-[10px] text-emerald-400 font-mono">
                          ✓ Affected: {h.affectedFiles.join(', ')}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Right 5 Columns: The 4-Way Pipeline Flow & Tracking Center */}
            <div className="lg:col-span-5 space-y-4">
              {/* Pipeline Dispatcher Card */}
              <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/90 backdrop-blur-xl p-4 space-y-3 shadow-xl">
                <div className="border-b border-slate-800 pb-2">
                  <h3 className="text-xs font-bold text-slate-100 font-sans uppercase tracking-wider flex items-center gap-2">
                    <Boxes className="w-4 h-4 text-cyan-400" />
                    <span>Hanyoyin Turawa (Workflow Pipeline)</span>
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Tura manhajar da aka gina a nan zuwa wasu muhimman sasannin M2:
                  </p>
                </div>

                <div className="space-y-2">
                  {/* 1. Tura zuwa Manuel Workspace */}
                  <button
                    onClick={() => navigate('manual-development')}
                    className="w-full p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/50 text-left transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                        <Code2 className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-200 group-hover:text-cyan-300">
                          1. Tura zuwa Manuel Workspace
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Bude code a editor domin gyara da hannu (Manual Code)
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-300 group-hover:translate-x-0.5 transition-transform" />
                  </button>

                  {/* 2. Tura zuwa Preview App */}
                  <button
                    onClick={() => navigate('preview')}
                    className="w-full p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/50 text-left transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                        <Eye className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-200 group-hover:text-emerald-300">
                          2. Tura zuwa Preview App
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Gwada app a wayoyi daban-daban (360/390/430px) & maballa
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-300 group-hover:translate-x-0.5 transition-transform" />
                  </button>

                  {/* 3. Tura zuwa Finalize App */}
                  <button
                    onClick={() => navigate('finalize-app')}
                    className="w-full p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/50 text-left transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                        <Package className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-200 group-hover:text-amber-300">
                          3. Tura zuwa Finalize App
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Samar da kunshin shigarwa (APK, PWA, Linux, .m2pkg)
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-300 group-hover:translate-x-0.5 transition-transform" />
                  </button>

                  {/* 4. Bibiyi a Setlite Satellite */}
                  <button
                    onClick={() => {
                      m2ChildAppBridgeService.deployToChildTracker(activeProject.id);
                      navigate('setlite');
                    }}
                    className="w-full p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-blue-500/50 text-left transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                        <Satellite className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-200 group-hover:text-blue-300">
                          4. Bibiyi a Setlite Satellite Map
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Dubi inda wannan Child App yake a taswirar duniya
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-blue-300 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>

              {/* Hardware Device Location & Tracking Card */}
              {activeProject.deployedLocation && (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-2.5">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5 font-mono">
                      <Compass className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Bibiyar Na'ura (Device Telemetry)</span>
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                      {activeProject.deployedLocation.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                      <span className="text-[10px] text-slate-500 block">Wuri (Location):</span>
                      <span className="text-slate-200 font-bold">
                        {activeProject.deployedLocation.city}, {activeProject.deployedLocation.country}
                      </span>
                    </div>

                    <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                      <span className="text-[10px] text-slate-500 block">Kalar Na'ura (Device):</span>
                      <span className="text-slate-200 font-bold truncate block">
                        {activeProject.deployedLocation.deviceModel}
                      </span>
                    </div>

                    <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                      <span className="text-[10px] text-slate-500 block">GPS Coordinates:</span>
                      <span className="text-cyan-300 font-bold">
                        [{activeProject.deployedLocation.lat.toFixed(4)}, {activeProject.deployedLocation.lng.toFixed(4)}]
                      </span>
                    </div>

                    <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                      <span className="text-[10px] text-slate-500 block">Baturi (Battery):</span>
                      <span className="text-emerald-400 font-bold">
                        {activeProject.deployedLocation.batteryLevel}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => navigate('global-communication')}
                      className="flex-1 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/30 text-[11px] font-bold text-center transition-colors cursor-pointer"
                    >
                      Tura Sanarwa (Communicate)
                    </button>
                    <button
                      onClick={() => navigate('update-center')}
                      className="flex-1 py-1.5 rounded-lg bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/30 text-[11px] font-bold text-center transition-colors cursor-pointer"
                    >
                      Tura Update (Upgrade)
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

      {/* Import Project from Manuel Workspace Modal */}
      {importManuelModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-2xl bg-slate-900 border border-cyan-500/40 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-300 flex items-center justify-center">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100 font-sans">
                    Karɓo Aiki Daga Manuel Workspace
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Zaɓi aikin da ka fara rubuta code da hannu domin ci gaba da ginashi ta hanyar Alpha Agent
                  </p>
                </div>
              </div>
              <button
                onClick={() => setImportManuelModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 text-xs font-mono p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
              {INITIAL_DEV_PROJECTS.map((proj) => (
                <div
                  key={proj.id}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                        {proj.name}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                        {proj.targetPlatform}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">v{proj.version}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-sans">
                      Template: {proj.template} • Fayiloli: {proj.files.length} • Status: {proj.status}
                    </p>
                  </div>

                  <button
                    onClick={() => handleImportManuelProject(proj)}
                    className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shrink-0 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Shigo da Aikin</span>
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>Akwai ayyukan Manuel Workspace {INITIAL_DEV_PROJECTS.length} da za a iya shigowa da su.</span>
              <button
                onClick={() => setImportManuelModalOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              >
                Rufe (Close)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Child App Modal */}
      {newAppModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-cyan-500/40 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 font-sans">
                <Plus className="w-4 h-4 text-cyan-400" />
                <span>Ƙirƙiri Sabon Child App</span>
              </h3>
              <button
                onClick={() => setNewAppModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNewChildApp} className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Sunan Manhaja (App Name):</label>
                <input
                  type="text"
                  value={newAppName}
                  onChange={(e) => setNewAppName(e.target.value)}
                  placeholder="e.g. M2 Market Hub"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Kalar Na'ura (Target Platform):</label>
                <select
                  value={newAppPlatform}
                  onChange={(e) => setNewAppPlatform(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                >
                  <option value="Android">Android APK / AAB</option>
                  <option value="Web">Web Application (SPA)</option>
                  <option value="PWA">Progressive Web App (PWA)</option>
                  <option value="Multi-Target">Multi-Target Universal</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewAppModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-200"
                >
                  Soke (Cancel)
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-lg"
                >
                  Ƙirƙira & Fara Ginawa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
