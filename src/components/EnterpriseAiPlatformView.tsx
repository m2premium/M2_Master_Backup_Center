import React, { useState } from 'react';
import {
  Bot,
  Cpu,
  Sparkles,
  Zap,
  Search,
  ShieldCheck,
  CheckCircle2,
  Sliders,
  Play,
  ArrowRight,
  Database,
  Terminal,
  Activity,
  Layers,
  Lock,
  Globe,
  RefreshCw,
  Server,
  FileText,
  Key,
  Shield,
  History,
  Check,
  AlertTriangle,
  Boxes,
  Code2,
  Workflow,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AiAuditLedgerRecord,
  AiExecutionLevelDef,
  AiExecutionLevelNum,
  AiGatewayRequest,
  AiModuleCode,
  AiModuleDef,
  AiProviderConnector,
  AiProviderType,
  AiSearchSource,
} from '../types';

interface EnterpriseAiPlatformViewProps {
  aiModules: AiModuleDef[];
  aiProviders: AiProviderConnector[];
  aiExecutionLevels: AiExecutionLevelDef[];
  aiGatewayRequests: AiGatewayRequest[];
  aiAuditLedger: AiAuditLedgerRecord[];
  onDispatchGatewayRequest: (
    targetModule: AiModuleCode,
    prompt: string,
    provider: AiProviderType,
    executionLevel: AiExecutionLevelNum
  ) => Promise<void>;
  onToggleProvider: (providerId: string) => Promise<void>;
  onSearchAi: (query: string, sources: AiSearchSource[]) => Promise<any>;
}

export const EnterpriseAiPlatformView: React.FC<EnterpriseAiPlatformViewProps> = ({
  aiModules,
  aiProviders,
  aiExecutionLevels,
  aiGatewayRequests,
  aiAuditLedger,
  onDispatchGatewayRequest,
  onToggleProvider,
  onSearchAi,
}) => {
  const [activeTab, setActiveTab] = useState<'gateway' | 'modules' | 'providers' | 'levels' | 'search' | 'audit'>('gateway');

  // Gateway Form State
  const [promptInput, setPromptInput] = useState<string>('Analyze database index efficiency for audit_logs table');
  const [targetModuleInput, setTargetModuleInput] = useState<AiModuleCode>('AI-010');
  const [providerInput, setProviderInput] = useState<AiProviderType>('Google Gemini');
  const [executionLevelInput, setExecutionLevelInput] = useState<AiExecutionLevelNum>(3);
  const [isDispatching, setIsDispatching] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Search Engine State
  const [searchQuery, setSearchQuery] = useState<string>('database schema index');
  const [selectedSources, setSelectedSources] = useState<AiSearchSource[]>([
    'Internal Registry',
    'Installed Modules',
    'Documentation',
    'Database Metadata',
  ]);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  const handleTriggerGateway = async () => {
    if (!promptInput.trim()) {
      setStatusMessage('Please enter a prompt instruction.');
      return;
    }
    setIsDispatching(true);
    setStatusMessage(`Routing request through AI-001 Gateway (${targetModuleInput}) to ${providerInput}...`);
    try {
      await onDispatchGatewayRequest(targetModuleInput, promptInput, providerInput, executionLevelInput);
      setStatusMessage(`AI request executed successfully via ${providerInput} at Level ${executionLevelInput}.`);
    } catch (err) {
      setStatusMessage('AI Gateway request failed.');
    } finally {
      setIsDispatching(false);
    }
  };

  const handleTriggerToggleProvider = async (pId: string) => {
    try {
      await onToggleProvider(pId);
      setStatusMessage(`Updated connector state for provider [${pId}].`);
    } catch (err) {
      setStatusMessage('Failed to toggle provider.');
    }
  };

  const handleTriggerSearch = async () => {
    setIsSearching(true);
    try {
      const res = await onSearchAi(searchQuery, selectedSources);
      if (res && res.results) {
        setSearchResults(res.results);
      }
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const allSearchSources: AiSearchSource[] = [
    'Internal Registry',
    'Installed Applications',
    'Installed Modules',
    'Documentation',
    'Database Metadata',
    'Logs',
    'Build History',
    'Backup History',
    'AI Knowledge Base',
    'External AI Search',
    'External Internet Search',
  ];

  return (
    <div className="space-y-6">
      {/* Header Architecture Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-purple-400 font-mono text-xs mb-2">
              <Bot className="w-4 h-4" />
              <span>CMD-011 BLUEPRINT</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400">PHASE A</span>
              <span className="text-slate-600">•</span>
              <span className="bg-purple-950 text-purple-300 px-2 py-0.5 rounded text-[10px] font-semibold border border-purple-800">
                CRITICAL PRIORITY
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-100 tracking-tight">
              Enterprise AI Platform Architecture
            </h1>
            <p className="text-slate-400 text-xs md:text-sm mt-1.5 max-w-3xl leading-relaxed">
              Centralized AI Platform Service providing unified AI Gateway (AI-001), 20 AI Core Modules, multi-provider hot-swappable connectors, 5 execution safety levels, and immutable AI audit governance.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('gateway')}
              className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-lg shadow-purple-900/30 transition-all active:scale-95"
            >
              <Sparkles className="w-4 h-4" />
              <span>AI Gateway Sandbox</span>
            </button>
          </div>
        </div>

        {/* Status Notification Toast */}
        {statusMessage && (
          <div className="mt-4 p-3 bg-slate-950 border border-purple-800/80 rounded-xl text-xs text-purple-300 font-mono flex items-center justify-between animate-fadeIn">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
              <span>{statusMessage}</span>
            </div>
            <button onClick={() => setStatusMessage(null)} className="text-slate-500 hover:text-slate-300">
              Dismiss
            </button>
          </div>
        )}

        {/* Top Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[10px] text-slate-500 font-mono">AI GATEWAY</div>
            <div className="text-lg font-bold text-purple-400 mt-0.5">AI-001 Active</div>
            <div className="text-[10px] text-emerald-400 font-medium">Unified Single Entry</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[10px] text-slate-500 font-mono">AI CORE MODULES</div>
            <div className="text-lg font-bold text-slate-200 mt-0.5">{aiModules.length} Modules</div>
            <div className="text-[10px] text-slate-400">AI-001 through AI-020</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[10px] text-slate-500 font-mono">PROVIDER CONNECTORS</div>
            <div className="text-lg font-bold text-indigo-400 mt-0.5">{aiProviders.length} Providers</div>
            <div className="text-[10px] text-emerald-400 font-medium">Hot-Swappable</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[10px] text-slate-500 font-mono">EXECUTION LEVELS</div>
            <div className="text-lg font-bold text-cyan-400 mt-0.5">5 Levels</div>
            <div className="text-[10px] text-slate-400">Read Only to Auto</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[10px] text-slate-500 font-mono">SEARCH SOURCES</div>
            <div className="text-lg font-bold text-emerald-400 mt-0.5">11 Sources</div>
            <div className="text-[10px] text-slate-400">Registry, DB, Logs, KB</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[10px] text-slate-500 font-mono">AUDIT GOVERNANCE</div>
            <div className="text-lg font-bold text-blue-400 mt-0.5">AI-020 Ledger</div>
            <div className="text-[10px] text-emerald-400 font-medium">Rollback Enabled</div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 overflow-x-auto pb-1 custom-scrollbar">
        {[
          { id: 'gateway', label: 'AI Gateway (AI-001) & Playground', icon: Sparkles },
          { id: 'modules', label: '20 AI Core Modules (AI-001..20)', icon: Boxes },
          { id: 'providers', label: 'AI Provider Manager (AI-002)', icon: Server },
          { id: 'levels', label: '5 Execution Safety Levels', icon: ShieldCheck },
          { id: 'search', label: 'Multi-Source AI Search (AI-005)', icon: Search },
          { id: 'audit', label: 'AI Audit & Rollback Ledger (AI-020)', icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
                isActive
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: AI GATEWAY & PLAYGROUND */}
      {activeTab === 'gateway' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Col: Prompt Dispatcher Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Dispatch via AI Gateway (AI-001)</span>
            </h3>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Target AI Core Module</label>
              <select
                value={targetModuleInput}
                onChange={(e) => setTargetModuleInput(e.target.value as AiModuleCode)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-mono"
              >
                {aiModules.map((m) => (
                  <option key={m.code} value={m.code}>
                    {m.code} - {m.name} ({m.category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">AI Provider Connector</label>
              <select
                value={providerInput}
                onChange={(e) => setProviderInput(e.target.value as AiProviderType)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-medium"
              >
                {aiProviders.map((p) => (
                  <option key={p.id} value={p.type}>
                    {p.name} ({p.status})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Execution Safety Level (1 - 5)</label>
              <select
                value={executionLevelInput}
                onChange={(e) => setExecutionLevelInput(Number(e.target.value) as AiExecutionLevelNum)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-medium"
              >
                {aiExecutionLevels.map((lvl) => (
                  <option key={lvl.level} value={lvl.level}>
                    Level {lvl.level}: {lvl.name} {lvl.ownerOnly ? '(Owner Only)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Prompt Instruction</label>
              <textarea
                rows={4}
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Enter natural language command..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-sans leading-relaxed resize-none"
              />
            </div>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] text-slate-400 leading-relaxed space-y-1">
              <div className="font-bold text-slate-300">Global AI Rule:</div>
              <div>No application communicates directly with external AI providers. All requests route through AI-001 Gateway with RBAC & Audit Logging.</div>
            </div>

            <button
              onClick={handleTriggerGateway}
              disabled={isDispatching}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-900/40 transition-all active:scale-95 disabled:opacity-50"
            >
              <Play className={`w-4 h-4 ${isDispatching ? 'animate-spin' : ''}`} />
              <span>{isDispatching ? 'Dispatching via Gateway...' : 'Send AI Gateway Request'}</span>
            </button>
          </div>

          {/* Right 2 Cols: Live Gateway Request Stream & Responses */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-purple-400" />
                  <span>AI Gateway Request Activity Stream</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Real-time stream of all AI requests dispatched across ecosystem applications.
                </p>
              </div>

              <span className="px-2.5 py-1 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded-lg text-xs font-mono font-semibold">
                GATEWAY: ONLINE
              </span>
            </div>

            <div className="space-y-3">
              {aiGatewayRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2 hover:border-slate-700 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-purple-950 text-purple-300 border border-purple-800 rounded font-mono text-[10px] font-bold">
                        {req.id}
                      </span>
                      <span className="px-2 py-0.5 bg-slate-900 text-slate-300 border border-slate-800 rounded font-mono text-[10px]">
                        Target: {req.targetModule}
                      </span>
                      <span className="px-2 py-0.5 bg-indigo-950 text-indigo-300 border border-indigo-800 rounded text-[10px] font-mono">
                        {req.provider} ({req.model})
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span className="text-cyan-400 font-bold">Level {req.executionLevel}</span>
                      <span className="text-slate-500">•</span>
                      <span className="text-slate-400">{req.durationMs}ms</span>
                    </div>
                  </div>

                  <div className="text-xs font-bold text-slate-200 mt-1">Prompt: "{req.prompt}"</div>

                  <div className="p-3 bg-slate-900/90 border border-slate-800/80 rounded-lg text-xs text-slate-300 font-mono leading-relaxed">
                    {req.response}
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono pt-1">
                    <span>Caller: {req.callerId}</span>
                    <span>Timestamp: {req.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 20 AI CORE MODULES */}
      {activeTab === 'modules' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Boxes className="w-4 h-4 text-purple-400" />
                <span>AI-001 through AI-020 Core Platform Modules</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Centralized AI subsystem modules servicing development, search, testing, code review, and audit.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {aiModules.map((mod) => (
              <div
                key={mod.code}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg space-y-3 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-md bg-purple-950 text-purple-300 border border-purple-800 text-xs font-mono font-bold">
                    {mod.code}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 text-[10px] font-semibold">
                    {mod.status}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-100 group-hover:text-purple-400 transition-colors">
                    {mod.name}
                  </h4>
                  <span className="text-[10px] font-mono text-slate-500 uppercase">{mod.category}</span>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed min-h-[48px]">{mod.description}</p>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                  <span>Last Verified:</span>
                  <span className="text-slate-400">{mod.lastCheckAt}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: AI PROVIDER CONNECTORS */}
      {activeTab === 'providers' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Server className="w-5 h-5 text-indigo-400" />
              <span>AI-002 Hot-Swappable Provider Connectors</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Providers are installable as independent connectors. External providers can be replaced without modifying application code.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {aiProviders.map((p) => (
              <div
                key={p.id}
                className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4 flex flex-col justify-between hover:border-slate-700 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 bg-slate-900 text-indigo-300 border border-indigo-900 rounded font-mono text-xs font-bold">
                      {p.id}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        p.status === 'Active'
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                          : 'bg-amber-950 text-amber-300 border-amber-800'
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-slate-100">{p.name}</h4>
                    <div className="text-[10px] font-mono text-slate-500">{p.type}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-2">
                    <div className="p-2 bg-slate-900 rounded-lg border border-slate-800/80">
                      <div className="text-[10px] text-slate-500">Latency</div>
                      <div className="font-bold text-emerald-400 mt-0.5">{p.latencyMs}ms</div>
                    </div>

                    <div className="p-2 bg-slate-900 rounded-lg border border-slate-800/80">
                      <div className="text-[10px] text-slate-500">Models Available</div>
                      <div className="font-bold text-cyan-400 mt-0.5">{p.modelCount} Models</div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-500">Ping: {p.lastPingAt}</span>
                  <button
                    onClick={() => handleTriggerToggleProvider(p.id)}
                    className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold transition-all"
                  >
                    {p.status === 'Active' ? 'Set Standby' : 'Activate Connector'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: 5 EXECUTION SAFETY LEVELS */}
      {activeTab === 'levels' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-cyan-400" />
              <span>5 AI Execution Safety Levels & Authorization Matrix</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Hierarchical execution levels controlling read, draft, approval-gated, and autonomous AI operations.
            </p>
          </div>

          <div className="space-y-3">
            {aiExecutionLevels.map((lvl) => (
              <div
                key={lvl.level}
                className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-700 transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-950 border border-purple-800 text-purple-400 font-mono text-sm font-bold flex items-center justify-center shrink-0">
                    L{lvl.level}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                      <span>{lvl.name}</span>
                      {lvl.ownerOnly && (
                        <span className="px-2 py-0.5 bg-rose-950 text-rose-300 border border-rose-800 rounded text-[10px] font-mono font-bold">
                          Owner Super Admin Only
                        </span>
                      )}
                      {lvl.approvalRequired && (
                        <span className="px-2 py-0.5 bg-amber-950 text-amber-300 border border-amber-800 rounded text-[10px] font-mono font-bold">
                          Approval Required
                        </span>
                      )}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{lvl.description}</p>
                  </div>
                </div>

                <div className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-300 shrink-0 self-end md:self-center">
                  RBAC Validated
                </div>
              </div>
            ))}
          </div>

          {/* Security Protocols List */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3">
            <h4 className="text-xs font-mono font-bold text-purple-400 uppercase">
              Mandatory Security Checks per Request:
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800/80 font-mono text-slate-300">
                1. User Authentication
              </div>
              <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800/80 font-mono text-slate-300">
                2. Permission Validation
              </div>
              <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800/80 font-mono text-slate-300">
                3. Audit Logging
              </div>
              <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800/80 font-mono text-slate-300">
                4. Session Validation
              </div>
              <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800/80 font-mono text-slate-300">
                5. Data Protection
              </div>
              <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800/80 font-mono text-slate-300">
                6. Request Approval
              </div>
              <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800/80 font-mono text-slate-300">
                7. Response Validation
              </div>
              <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800/80 font-mono text-slate-300">
                8. Rollback Tracking
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: MULTI-SOURCE AI SEARCH */}
      {activeTab === 'search' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Search className="w-5 h-5 text-emerald-400" />
              <span>AI-005 Multi-Source Neural Search Engine</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Unified query engine indexing 11 distinct sources across ecosystem registries, databases, and logs.
            </p>
          </div>

          <div className="space-y-4">
            {/* Search Input Bar */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search across all 11 sources (e.g., database schema index, CMD-009, build history)..."
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-sans"
                />
              </div>

              <button
                onClick={handleTriggerSearch}
                disabled={isSearching}
                className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg transition-all active:scale-95 disabled:opacity-50"
              >
                <Search className="w-3.5 h-3.5" />
                <span>{isSearching ? 'Searching...' : 'Execute Neural Search'}</span>
              </button>
            </div>

            {/* Source Toggles */}
            <div>
              <div className="text-[10px] font-mono text-slate-500 mb-2 uppercase">11 Indexed Sources:</div>
              <div className="flex flex-wrap gap-1.5">
                {allSearchSources.map((src) => {
                  const isSel = selectedSources.includes(src);
                  return (
                    <button
                      key={src}
                      onClick={() => {
                        if (isSel) setSelectedSources(selectedSources.filter((s) => s !== src));
                        else setSelectedSources([...selectedSources, src]);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all ${
                        isSel
                          ? 'bg-purple-950 text-purple-300 border border-purple-800'
                          : 'bg-slate-950 text-slate-500 border border-slate-800'
                      }`}
                    >
                      {src}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Search Results Display */}
            {searchResults.length > 0 && (
              <div className="space-y-3 pt-3 border-t border-slate-800">
                <div className="text-xs font-mono text-slate-400">Search Results ({searchResults.length} matches):</div>
                {searchResults.map((res, i) => (
                  <div key={i} className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-purple-400">{res.title}</span>
                      <span className="text-[10px] font-mono text-emerald-400">{res.matchScore}% Match Score</span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-500">{res.source}</div>
                    <p className="text-xs text-slate-300 leading-relaxed mt-1">{res.snippet}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: AI AUDIT & ROLLBACK LEDGER */}
      {activeTab === 'audit' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <History className="w-5 h-5 text-purple-400" />
                <span>AI-020 Immutable Audit & Rollback Ledger</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Every AI operation is recorded. All AI-generated changes support immediate state rollback.
              </p>
            </div>

            <span className="px-3 py-1 bg-purple-950 text-purple-300 border border-purple-800 rounded-lg text-xs font-mono font-semibold">
              LEDGER VERIFIED
            </span>
          </div>

          <div className="space-y-3">
            {aiAuditLedger.map((rec) => (
              <div
                key={rec.id}
                className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-700 transition-all"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-purple-950 text-purple-300 border border-purple-800 rounded font-mono text-[10px] font-bold">
                      {rec.id}
                    </span>
                    <span className="px-2 py-0.5 bg-slate-900 text-slate-300 border border-slate-800 rounded font-mono text-[10px]">
                      Req: {rec.requestId}
                    </span>
                    <span className="text-xs font-bold text-slate-200">{rec.action}</span>
                  </div>

                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{rec.details}</p>

                  <div className="flex items-center gap-3 text-[10px] text-slate-500 font-mono mt-2">
                    <span>Provider: {rec.provider}</span>
                    <span>•</span>
                    <span>Level {rec.executionLevel}</span>
                    <span>•</span>
                    <span>Timestamp: {rec.timestamp}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {rec.rollbackSupported && (
                    <button className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-all">
                      <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Rollback State</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
