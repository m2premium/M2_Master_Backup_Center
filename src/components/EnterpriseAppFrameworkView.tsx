import React, { useState } from 'react';
import {
  Layout,
  Layers,
  Box,
  Cpu,
  Boxes,
  Zap,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Sliders,
  Plus,
  Play,
  ArrowRight,
  GitFork,
  FileCode,
  Users,
  Building2,
  Activity,
  DollarSign,
  GraduationCap,
  CreditCard,
  ShoppingBag,
  UserCheck,
  Truck,
  Factory,
  Landmark,
  Bot,
  Check,
  RefreshCw,
  FolderTree,
  Lock,
  Search,
  Database,
  Smartphone,
  Tablet,
  Monitor,
  Terminal,
  Server,
  Layers3,
} from 'lucide-react';
import {
  AiAssistanceSuggestion,
  AppLifecycleStage,
  AppTemplate,
  FrameworkAppRecord,
  FrameworkAppType,
  FrameworkModuleDef,
  ModuleManagementOp,
  TenancyModel,
} from '../types';

interface EnterpriseAppFrameworkViewProps {
  frameworkModules: FrameworkModuleDef[];
  lifecycleStages: AppLifecycleStage[];
  appTemplates: AppTemplate[];
  frameworkApps: FrameworkAppRecord[];
  aiSuggestions: AiAssistanceSuggestion[];
  onCreateApp: (name: string, appType: FrameworkAppType, tenancyModel: TenancyModel, templateName: string) => Promise<void>;
  onExecuteModuleOp: (moduleCode: string, op: ModuleManagementOp, targetAppId?: string) => Promise<void>;
  onApplyAiSuggestion: (suggestionId: string) => Promise<void>;
}

export const EnterpriseAppFrameworkView: React.FC<EnterpriseAppFrameworkViewProps> = ({
  frameworkModules,
  lifecycleStages,
  appTemplates,
  frameworkApps,
  aiSuggestions,
  onCreateApp,
  onExecuteModuleOp,
  onApplyAiSuggestion,
}) => {
  const [activeTab, setActiveTab] = useState<'lifecycle' | 'modules' | 'templates' | 'hierarchy' | 'ops' | 'ai'>('lifecycle');
  const [appNameInput, setAppNameInput] = useState<string>('');
  const [appTypeInput, setAppTypeInput] = useState<FrameworkAppType>('Multi-Platform Application');
  const [tenancyInput, setTenancyInput] = useState<TenancyModel>('Enterprise Deployment');
  const [templateInput, setTemplateInput] = useState<string>('Blank Enterprise Blueprint');
  const [selectedModuleCode, setSelectedModuleCode] = useState<string>('AF-003');
  const [selectedOp, setSelectedOp] = useState<ModuleManagementOp>('Update');
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [isExecutingOp, setIsExecutingOp] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleTriggerCreateApp = async () => {
    if (!appNameInput.trim()) {
      setStatusMessage('Please enter a valid application name.');
      return;
    }
    setIsCreating(true);
    setStatusMessage(`Instantiating application [${appNameInput}] via AF-001 Wizard...`);
    try {
      await onCreateApp(appNameInput, appTypeInput, tenancyInput, templateInput);
      setStatusMessage(`Application [${appNameInput}] created & registered in Global Registry!`);
      setAppNameInput('');
    } catch (err) {
      setStatusMessage('Failed to create application.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleTriggerModuleOp = async () => {
    setIsExecutingOp(true);
    setStatusMessage(`Executing operation [${selectedOp}] on module ${selectedModuleCode}...`);
    try {
      await onExecuteModuleOp(selectedModuleCode, selectedOp);
      setStatusMessage(`Operation [${selectedOp}] on ${selectedModuleCode} executed successfully.`);
    } catch (err) {
      setStatusMessage('Module operation failed.');
    } finally {
      setIsExecutingOp(false);
    }
  };

  const appTypesList: FrameworkAppType[] = [
    'Android',
    'iOS',
    'Web Application',
    'Progressive Web App (PWA)',
    'Windows Desktop',
    'Linux Desktop',
    'macOS Desktop',
    'API Service',
    'Hybrid Application',
    'Multi-Platform Application',
  ];

  const tenancyModelsList: TenancyModel[] = [
    'Single User',
    'Multi User',
    'Single Tenant',
    'Multi Tenant',
    'Branch-Based',
    'Organization-Based',
    'Enterprise Deployment',
  ];

  const moduleOpsList: ModuleManagementOp[] = [
    'Install',
    'Update',
    'Upgrade',
    'Replace',
    'Expand',
    'Reduce',
    'Hide',
    'Unhide',
    'Freeze',
    'Rollback',
    'Restore',
    'Remove',
  ];

  const getTemplateIcon = (iconName: string) => {
    switch (iconName) {
      case 'Activity':
        return Activity;
      case 'DollarSign':
        return DollarSign;
      case 'GraduationCap':
        return GraduationCap;
      case 'Boxes':
        return Boxes;
      case 'CreditCard':
        return CreditCard;
      case 'Users':
        return Users;
      case 'Building2':
        return Building2;
      case 'ShoppingBag':
        return ShoppingBag;
      case 'UserCheck':
        return UserCheck;
      case 'Truck':
        return Truck;
      case 'Factory':
        return Factory;
      case 'Landmark':
        return Landmark;
      default:
        return FileCode;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Architecture Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs mb-2">
              <Layout className="w-4 h-4" />
              <span>CMD-010 BLUEPRINT</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400">PHASE A</span>
              <span className="text-slate-600">•</span>
              <span className="bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded text-[10px] font-semibold border border-cyan-800">
                CRITICAL PRIORITY
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-100 tracking-tight">
              Application Development Framework
            </h1>
            <p className="text-slate-400 text-xs md:text-sm mt-1.5 max-w-3xl leading-relaxed">
              Permanent Enterprise Application Development Framework for designing, developing, testing, building, deploying, maintaining, and evolving every application in M2-Master V2.0.0.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('lifecycle')}
              className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-lg shadow-cyan-900/30 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Launch App Wizard</span>
            </button>
          </div>
        </div>

        {/* Status Notification Toast */}
        {statusMessage && (
          <div className="mt-4 p-3 bg-slate-950 border border-cyan-800/80 rounded-xl text-xs text-cyan-300 font-mono flex items-center justify-between animate-fadeIn">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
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
            <div className="text-[10px] text-slate-500 font-mono">FRAMEWORK MODULES</div>
            <div className="text-lg font-bold text-cyan-400 mt-0.5">{frameworkModules.length} / 15</div>
            <div className="text-[10px] text-emerald-400 font-medium">AF-001 through AF-015</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[10px] text-slate-500 font-mono">LIFECYCLE STAGES</div>
            <div className="text-lg font-bold text-slate-200 mt-0.5">12 Stages</div>
            <div className="text-[10px] text-slate-400">Stage 01 - Stage 12</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[10px] text-slate-500 font-mono">APP TEMPLATES</div>
            <div className="text-lg font-bold text-indigo-400 mt-0.5">{appTemplates.length} Templates</div>
            <div className="text-[10px] text-slate-400">Healthcare, Finance, etc.</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[10px] text-slate-500 font-mono">APP TYPES SUPPORTED</div>
            <div className="text-lg font-bold text-purple-400 mt-0.5">10 Formats</div>
            <div className="text-[10px] text-slate-400">Mobile, Web, OS, API</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[10px] text-slate-500 font-mono">TENANCY MODELS</div>
            <div className="text-lg font-bold text-emerald-400 mt-0.5">7 Models</div>
            <div className="text-[10px] text-slate-400">Single, Multi, Org, etc.</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[10px] text-slate-500 font-mono">REGISTERED APPS</div>
            <div className="text-lg font-bold text-blue-400 mt-0.5">{frameworkApps.length} Apps</div>
            <div className="text-[10px] text-emerald-400 font-medium">Registry Synchronized</div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 overflow-x-auto pb-1 custom-scrollbar">
        {[
          { id: 'lifecycle', label: '12-Stage Lifecycle & Wizard', icon: Zap },
          { id: 'modules', label: '15 Framework Modules (AF-001..15)', icon: Boxes },
          { id: 'templates', label: '13 Reusable Templates', icon: FileCode },
          { id: 'hierarchy', label: '8-Level Structural Hierarchy', icon: FolderTree },
          { id: 'ops', label: 'Module Operations Suite', icon: Sliders },
          { id: 'ai', label: 'AI Architecture Assistant', icon: Bot },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
                isActive
                  ? 'bg-cyan-600 text-white shadow-md'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: 12-STAGE LIFECYCLE & APP WIZARD */}
      {activeTab === 'lifecycle' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols: 12 Lifecycle Stages */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-cyan-400" />
                  <span>Standardized 12-Stage Application Lifecycle</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Universal lifecycle inherited by all applications created under M2-Master V2.0.0.
                </p>
              </div>

              <div className="px-3 py-1 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded-lg text-xs font-mono font-semibold">
                LIFECYCLE STATUS: ACTIVE
              </div>
            </div>

            {/* Stages Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {lifecycleStages.map((stage) => (
                <div
                  key={stage.stageCode}
                  className="bg-slate-950 border border-slate-800/80 hover:border-slate-700 rounded-xl p-3.5 transition-all flex items-start gap-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-800 text-cyan-400 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    {String(stage.stageNumber).padStart(2, '0')}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-500">{stage.stageCode}</span>
                      <h4 className="text-xs font-bold text-slate-200">{stage.name}</h4>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{stage.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Col: AF-001 Application Wizard Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
                <Plus className="w-4 h-4 text-cyan-400" />
                <span>AF-001 Application Wizard</span>
              </h3>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Application Name</label>
                <input
                  type="text"
                  placeholder="e.g. Smart Logistics Portal"
                  value={appNameInput}
                  onChange={(e) => setAppNameInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Application Target Format</label>
                <select
                  value={appTypeInput}
                  onChange={(e) => setAppTypeInput(e.target.value as FrameworkAppType)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                >
                  {appTypesList.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Tenancy Model</label>
                <select
                  value={tenancyInput}
                  onChange={(e) => setTenancyInput(e.target.value as TenancyModel)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                >
                  {tenancyModelsList.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Domain Template Pre-Pack</label>
                <select
                  value={templateInput}
                  onChange={(e) => setTemplateInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                >
                  {appTemplates.map((tpl) => (
                    <option key={tpl.id} value={tpl.name}>
                      {tpl.name} ({tpl.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-400 space-y-1">
                <div className="font-bold text-slate-300">Global Rules Auto-Enforcement:</div>
                <div className="text-[11px] leading-relaxed">
                  Every application automatically inherits Core Platform, Security Architecture, Accordion Navigation, Theme Engine, and Global Registry registration.
                </div>
              </div>
            </div>

            <button
              onClick={handleTriggerCreateApp}
              disabled={isCreating}
              className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-900/40 transition-all active:scale-95 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>{isCreating ? 'Creating Application...' : 'Instantiate Application'}</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: 15 FRAMEWORK MODULES (AF-001..15) */}
      {activeTab === 'modules' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Boxes className="w-4 h-4 text-cyan-400" />
                <span>AF-001 through AF-015 Framework Modules</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Core standardized subsystem modules powering application design, testing, database, and deployment.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {frameworkModules.map((mod) => (
              <div
                key={mod.code}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg space-y-3 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-md bg-cyan-950 text-cyan-300 border border-cyan-800 text-xs font-mono font-bold">
                    {mod.code}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 text-[10px] font-semibold">
                    {mod.status}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-100 group-hover:text-cyan-400 transition-colors">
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

      {/* TAB 3: 13 REUSABLE TEMPLATES */}
      {activeTab === 'templates' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <FileCode className="w-4 h-4 text-indigo-400" />
                <span>Industry Application Templates (13 Blueprints)</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Reusable architecture templates with pre-configured AF modules for rapid industry-specific deployment.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {appTemplates.map((tpl) => {
              const IconComponent = getTemplateIcon(tpl.icon);
              return (
                <div
                  key={tpl.id}
                  className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg space-y-4 flex flex-col justify-between transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-indigo-950/80 border border-indigo-800/80 text-indigo-400 flex items-center justify-center shrink-0">
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <span className="px-2.5 py-1 rounded-md bg-slate-950 text-indigo-300 border border-indigo-900/80 text-[10px] font-mono font-bold">
                        {tpl.category}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-slate-100">{tpl.name}</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed min-h-[40px]">{tpl.description}</p>
                    </div>

                    <div className="pt-2">
                      <div className="text-[10px] font-mono text-slate-500 mb-1.5">DEFAULT MODULE PRE-PACK:</div>
                      <div className="flex flex-wrap gap-1">
                        {tpl.defaultModules.map((m) => (
                          <span
                            key={m}
                            className="px-2 py-0.5 bg-slate-950 text-slate-300 border border-slate-800 rounded text-[10px] font-mono"
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setTemplateInput(tpl.name);
                      setAppNameInput(`${tpl.name} Instance`);
                      setActiveTab('lifecycle');
                    }}
                    className="w-full py-2 bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all mt-3"
                  >
                    <span>Use Blueprint</span>
                    <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: 8-LEVEL STRUCTURAL HIERARCHY */}
      {activeTab === 'hierarchy' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <FolderTree className="w-5 h-5 text-cyan-400" />
              <span>Application Structural Hierarchy (8 Layers)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Strict 8-level structural decomposition enforced across every application in M2-Master.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Visual Tree Breakdown */}
            <div className="space-y-2 font-mono text-xs">
              {[
                { level: '1. Application', desc: 'Top-level enterprise application boundary', code: 'APP-xxx', color: 'text-cyan-400 border-cyan-800 bg-cyan-950/60' },
                { level: '2. Module', desc: 'Major functional domain (AF-001..15 or custom)', code: 'MOD-xxx', color: 'text-indigo-400 border-indigo-800 bg-indigo-950/60' },
                { level: '3. Sub-Module', desc: 'Isolated sub-domain with permission scoping', code: 'SUB-xxx', color: 'text-purple-400 border-purple-800 bg-purple-950/60' },
                { level: '4. Feature', desc: 'Distinct user capability or operational feature', code: 'FTR-xxx', color: 'text-blue-400 border-blue-800 bg-blue-950/60' },
                { level: '5. Function', desc: 'Business logic handler or worker function', code: 'FNC-xxx', color: 'text-emerald-400 border-emerald-800 bg-emerald-950/60' },
                { level: '6. Component', desc: 'UI widget, React component, or display atomic block', code: 'CMP-xxx', color: 'text-teal-400 border-teal-800 bg-teal-950/60' },
                { level: '7. Service', desc: 'API route, backend worker, or RPC service handler', code: 'SVC-xxx', color: 'text-amber-400 border-amber-800 bg-amber-950/60' },
                { level: '8. Data Model', desc: 'Database schema entity, type definition, or store model', code: 'MDL-xxx', color: 'text-rose-400 border-rose-800 bg-rose-950/60' },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-xl border ${item.color} flex items-center justify-between gap-4 font-sans`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold">{item.code}</span>
                    <div>
                      <div className="text-xs font-bold text-slate-100">{item.level}</div>
                      <div className="text-[11px] text-slate-400">{item.desc}</div>
                    </div>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                </div>
              ))}
            </div>

            {/* Mandatory Metadata Attributes for Every Level */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                Mandatory Level Attributes (Inherited by All 8 Levels)
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {[
                  { name: 'Permanent ID', value: 'Immutable UUID generated at creation' },
                  { name: 'Parent ID', value: 'References parent node in hierarchy tree' },
                  { name: 'Version', value: 'Semantic version tag (e.g., 2.0.0)' },
                  { name: 'Registry Record', value: 'REG-001..030 registration entry' },
                  { name: 'Permission Profile', value: 'RBAC role & permission scope' },
                  { name: 'Dependency List', value: 'Verified module & package graph' },
                  { name: 'Documentation', value: 'Auto-generated API & architectural spec' },
                  { name: 'Audit History', value: 'Immutable modification audit trail' },
                ].map((attr, i) => (
                  <div key={i} className="p-3 bg-slate-900 border border-slate-800/80 rounded-xl space-y-1">
                    <div className="font-bold text-slate-200 text-xs flex items-center gap-1.5">
                      <Lock className="w-3 h-3 text-cyan-400" />
                      <span>{attr.name}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 leading-tight">{attr.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: MODULE OPERATIONS SUITE */}
      {activeTab === 'ops' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <span>12 Standard Module Operations</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Execute registry-verified lifecycle actions across Modules and Sub-Modules.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Op Executor Form */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h4 className="text-xs font-mono font-bold text-slate-300 uppercase">Execute Module Operation</h4>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Target Module Code</label>
                <select
                  value={selectedModuleCode}
                  onChange={(e) => setSelectedModuleCode(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                >
                  {frameworkModules.map((m) => (
                    <option key={m.code} value={m.code}>
                      {m.code} - {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Operation Action</label>
                <select
                  value={selectedOp}
                  onChange={(e) => setSelectedOp(e.target.value as ModuleManagementOp)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                >
                  {moduleOpsList.map((op) => (
                    <option key={op} value={op}>
                      {op}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-slate-900 border border-slate-800/80 rounded-xl text-xs text-slate-400 leading-relaxed">
                <strong className="text-cyan-400 font-mono">Registry Enforced:</strong> Dependency validation guarantees zero broken references during module replacement or removal.
              </div>

              <button
                onClick={handleTriggerModuleOp}
                disabled={isExecutingOp}
                className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-900/40 transition-all active:scale-95 disabled:opacity-50"
              >
                <Zap className={`w-3.5 h-3.5 ${isExecutingOp ? 'animate-spin' : ''}`} />
                <span>{isExecutingOp ? 'Executing Operation...' : 'Execute Operation'}</span>
              </button>
            </div>

            {/* 12 Operations Cards */}
            <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {moduleOpsList.map((op) => (
                <div
                  key={op}
                  onClick={() => setSelectedOp(op)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                    selectedOp === op
                      ? 'bg-cyan-950/80 border-cyan-500 shadow-lg shadow-cyan-950/50'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-100">{op}</span>
                    <CheckCircle2
                      className={`w-3.5 h-3.5 ${selectedOp === op ? 'text-cyan-400' : 'text-slate-600'}`}
                    />
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">Global Registry Safe</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: AI ARCHITECTURE ASSISTANT */}
      {activeTab === 'ai' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Bot className="w-5 h-5 text-cyan-400" />
                <span>AI Architecture & Development Assistant</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Automated recommendations for architecture guidance, code generation, test cases, and upgrade planning.
              </p>
            </div>

            <div className="px-3 py-1 bg-cyan-950 text-cyan-300 border border-cyan-800 rounded-lg text-xs font-mono font-semibold">
              AI ENGINE: GEMINI 2.0 PRO
            </div>
          </div>

          <div className="space-y-3">
            {aiSuggestions.map((sugg) => (
              <div
                key={sugg.id}
                className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-700 transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-800 text-cyan-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-cyan-400">{sugg.id}</span>
                      <span className="px-2 py-0.5 rounded bg-slate-900 text-purple-300 border border-purple-900 text-[10px] font-mono">
                        {sugg.category}
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400">
                        {sugg.confidenceScore}% Confidence
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-100 mt-1">{sugg.title}</h4>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{sugg.suggestion}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border ${
                      sugg.status === 'Applied'
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                        : 'bg-amber-950 text-amber-300 border-amber-800'
                    }`}
                  >
                    {sugg.status}
                  </span>

                  {sugg.status !== 'Applied' && (
                    <button
                      onClick={() => onApplyAiSuggestion(sugg.id)}
                      className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95 shadow-md"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve & Apply</span>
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
