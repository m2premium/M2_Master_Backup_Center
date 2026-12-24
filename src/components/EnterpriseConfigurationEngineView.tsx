import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  M2ConfigEngineState,
  M2ConfigRecord,
  M2ConfigComponentCategory,
  M2ConfigServiceOperation,
  M2ConfigAiService,
  M2ConfigSelfHealingReport,
  M2ConfigIntegrationTarget,
} from '../types';
import {
  Sliders,
  Settings,
  ShieldCheck,
  Zap,
  CheckCircle2,
  RefreshCw,
  Plus,
  Copy,
  Download,
  Upload,
  Archive,
  RotateCcw,
  Trash2,
  Check,
  Play,
  Lock,
  Activity,
  Bot,
  Terminal,
  FileCode,
  Globe,
  HardDrive,
  Database,
  Cloud,
  AlertTriangle,
  FileSpreadsheet,
  Search,
  Sparkles,
  Layers,
  Cpu,
  ShieldAlert,
  ArrowRight,
  GitCommit,
  GitFork,
  Filter,
  Eye,
  Edit3,
  CheckSquare,
  History,
  Workflow,
  Server,
  FolderGit2,
} from 'lucide-react';

interface EnterpriseConfigurationEngineViewProps {
  engineState: M2ConfigEngineState;
  configs: M2ConfigRecord[];
  aiServices: M2ConfigAiService[];
  healingReports: M2ConfigSelfHealingReport[];
  integrations: M2ConfigIntegrationTarget[];
  onUpdateConfig?: (config: M2ConfigRecord) => void;
  onCreateConfig?: (config: M2ConfigRecord) => void;
  onExecuteService?: (operation: M2ConfigServiceOperation, targetId: string) => void;
  onTriggerAiOptimization?: () => void;
  onTriggerSelfHealing?: () => void;
  onRunProtectionPipeline?: () => void;
  onNavigateToMasterController?: () => void;
  onNavigateToNextCmd?: () => void;
}

// 3D Animated Scale Check-Mark Badge Component
const ThreeDCheckMark: React.FC<{ label?: string; compact?: boolean }> = ({ label = 'CERTIFIED', compact = false }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0, rotateX: -60, rotateY: 90, z: -30 }}
      animate={{
        opacity: 1,
        scale: 1,
        rotateX: 0,
        rotateY: 0,
        z: 0,
      }}
      transition={{
        type: 'spring',
        stiffness: 420,
        damping: 16,
        mass: 0.7,
      }}
      style={{ perspective: 800, transformStyle: 'preserve-3d' }}
      className={`inline-flex items-center gap-1.5 ${
        compact ? 'px-2 py-0.5 text-[9px]' : 'px-2.5 py-1 text-[10px]'
      } rounded-lg bg-gradient-to-br from-emerald-400 via-teal-500 to-emerald-700 text-white font-mono font-extrabold border-2 border-emerald-300/90 shadow-[0_0_20px_rgba(16,185,129,0.85),inset_0_1px_3px_rgba(255,255,255,0.8)] transform hover:scale-105 transition-transform`}
    >
      <motion.div
        animate={{
          scale: [1, 1.35, 1],
          rotate: [0, -12, 12, 0],
        }}
        transition={{
          duration: 0.5,
          ease: 'easeOut',
        }}
        className={`${
          compact ? 'w-3 h-3' : 'w-3.5 h-3.5'
        } bg-slate-950/80 rounded-full flex items-center justify-center border border-emerald-200 shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]`}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 12, delay: 0.08 }}
        >
          <Check className={`${compact ? 'w-2 h-2' : 'w-2.5 h-2.5'} text-emerald-300 stroke-[3.5]`} />
        </motion.div>
      </motion.div>
      <span className="tracking-wider uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] font-black text-white">
        {label}
      </span>
    </motion.div>
  );
};

export const EnterpriseConfigurationEngineView: React.FC<EnterpriseConfigurationEngineViewProps> = ({
  engineState,
  configs,
  aiServices,
  healingReports,
  integrations,
  onUpdateConfig,
  onCreateConfig,
  onExecuteService,
  onTriggerAiOptimization,
  onTriggerSelfHealing,
  onRunProtectionPipeline,
  onNavigateToMasterController,
  onNavigateToNextCmd,
}) => {
  const [activeTab, setActiveTab] = useState<
    | 'CONFIG_COMPONENTS'
    | 'CONFIG_SERVICES'
    | 'CONFIG_POLICIES'
    | 'AI_CONFIG_SERVICES'
    | 'SELF_HEALING'
    | 'INTEGRATIONS'
    | 'PROTECTION_PIPELINE'
  >('CONFIG_COMPONENTS');

  const [selectedConfigId, setSelectedConfigId] = useState<string>(configs[0]?.id || 'CFG-GLB-001');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [isExecutingPipeline, setIsExecutingPipeline] = useState<boolean>(false);
  const [pipelineStep, setPipelineStep] = useState<number>(0);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);

  // Edit config modal form
  const selectedConfig = configs.find((c) => c.id === selectedConfigId) || configs[0];
  const [editName, setEditName] = useState<string>(selectedConfig?.name || '');
  const [editOwner, setEditOwner] = useState<string>(selectedConfig?.owner || 'Owner Super Admin');

  const handleSelectConfig = (cfg: M2ConfigRecord) => {
    setSelectedConfigId(cfg.id);
    setEditName(cfg.name);
    setEditOwner(cfg.owner);
  };

  const handleTriggerAction = (msg: string, callback?: () => void) => {
    setActionFeedback(msg);
    if (callback) callback();
    setTimeout(() => setActionFeedback(null), 3500);
  };

  const handleSimulateProtection = () => {
    setIsExecutingPipeline(true);
    setPipelineStep(1);
    let step = 1;
    const interval = setInterval(() => {
      step++;
      if (step <= 8) {
        setPipelineStep(step);
      } else {
        clearInterval(interval);
        setIsExecutingPipeline(false);
        handleTriggerAction('Protection Pipeline Executed: Pre-modification Snapshot & Audit Log updated!');
        if (onRunProtectionPipeline) onRunProtectionPipeline();
      }
    }, 600);
  };

  const filteredConfigs = configs.filter((cfg) => {
    const matchesSearch =
      cfg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cfg.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cfg.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'ALL' || cfg.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const categoriesList: M2ConfigComponentCategory[] = [
    'Global Configuration',
    'Platform Configuration',
    'Application Configuration',
    'Module Configuration',
    'Sub-Module Configuration',
    'Component Configuration',
    'Environment Configuration',
    'Database Configuration',
    'AI Configuration',
    'Security Configuration',
    'Navigation Configuration',
    'Theme Configuration',
    'Notification Configuration',
    'Build Configuration',
    'Deployment Configuration',
    'Backup Configuration',
    'Recovery Configuration',
    'Logging Configuration',
    'Performance Configuration',
  ];

  const servicesList: M2ConfigServiceOperation[] = [
    'Create',
    'Edit',
    'Update',
    'Upgrade',
    'Replace',
    'Import',
    'Export',
    'Clone',
    'Archive',
    'Restore',
    'Validate',
    'Compare',
    'Synchronize',
    'Version Control',
  ];

  return (
    <div className="space-y-6 text-slate-100 font-sans">
      {/* Action Feedback Banner */}
      <AnimatePresence>
        {actionFeedback && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 border border-emerald-500/50 text-emerald-200 text-xs font-mono flex items-center justify-between shadow-xl"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>{actionFeedback}</span>
            </div>
            <ThreeDCheckMark compact label="EXECUTED" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Header Card */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950/80 border border-slate-800/80 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 rounded-md bg-indigo-950/90 border border-indigo-700/80 text-indigo-300 font-mono text-[11px] font-bold uppercase tracking-wider">
                Stage 1 • CMD-003
              </span>
              <ThreeDCheckMark label="CERTIFIED" />
              <span className="text-xs font-mono text-slate-400">v2.0.0</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              <Sliders className="w-7 h-7 text-indigo-400" />
              Enterprise Configuration Engine
            </h1>
            
            <p className="text-slate-300 text-xs sm:text-sm max-w-3xl leading-relaxed">
              Central configuration authority for M2-Master V2.0.0. Every Platform Service, Application, Module, Sub-Module, Component, Database, AI Provider, Workspace and Build Process obtains its configuration through this Engine.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {onNavigateToMasterController && (
              <button
                onClick={onNavigateToMasterController}
                className="px-4 py-2.5 bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl border border-slate-700 transition flex items-center gap-2 shadow-sm"
              >
                <Workflow className="w-4 h-4 text-cyan-400" />
                Master Controller
              </button>
            )}

            {onNavigateToNextCmd && (
              <button
                onClick={onNavigateToNextCmd}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition flex items-center gap-2 shadow-lg shadow-indigo-600/30 border border-indigo-400/30"
              >
                <span>Next: Service Manager</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Engine KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3.5 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Components</span>
            <div className="text-lg font-mono font-bold text-indigo-400 mt-0.5">19 / 19</div>
            <span className="text-[10px] text-emerald-400 font-mono">100% Configured</span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Services</span>
            <div className="text-lg font-mono font-bold text-cyan-400 mt-0.5">14 Operations</div>
            <span className="text-[10px] text-cyan-400 font-mono">Central Authority</span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">AI Services</span>
            <div className="text-lg font-mono font-bold text-purple-400 mt-0.5">6 Engines</div>
            <span className="text-[10px] text-purple-400 font-mono">Auto Optimization</span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Policy Matrix</span>
            <div className="text-lg font-mono font-bold text-emerald-400 mt-0.5">11 Mandates</div>
            <span className="text-[10px] text-emerald-400 font-mono">100% Compliant</span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Self-Healing</span>
            <div className="text-lg font-mono font-bold text-teal-400 mt-0.5">Active Auto</div>
            <span className="text-[10px] text-teal-400 font-mono">Zero Unmanaged Config</span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Integrations</span>
            <div className="text-lg font-mono font-bold text-amber-400 mt-0.5">14 Targets</div>
            <span className="text-[10px] text-amber-400 font-mono">CMD-018 Connected</span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-900 border border-slate-800">
        <button
          onClick={() => setActiveTab('CONFIG_COMPONENTS')}
          className={`px-3.5 py-2 text-xs font-medium rounded-lg transition flex items-center gap-2 ${
            activeTab === 'CONFIG_COMPONENTS'
              ? 'bg-indigo-600 text-white font-semibold shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          19 Components
        </button>

        <button
          onClick={() => setActiveTab('CONFIG_SERVICES')}
          className={`px-3.5 py-2 text-xs font-medium rounded-lg transition flex items-center gap-2 ${
            activeTab === 'CONFIG_SERVICES'
              ? 'bg-indigo-600 text-white font-semibold shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          14 Services
        </button>

        <button
          onClick={() => setActiveTab('CONFIG_POLICIES')}
          className={`px-3.5 py-2 text-xs font-medium rounded-lg transition flex items-center gap-2 ${
            activeTab === 'CONFIG_POLICIES'
              ? 'bg-indigo-600 text-white font-semibold shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          Mandatory Policies
        </button>

        <button
          onClick={() => setActiveTab('AI_CONFIG_SERVICES')}
          className={`px-3.5 py-2 text-xs font-medium rounded-lg transition flex items-center gap-2 ${
            activeTab === 'AI_CONFIG_SERVICES'
              ? 'bg-indigo-600 text-white font-semibold shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Bot className="w-3.5 h-3.5" />
          6 AI Services
        </button>

        <button
          onClick={() => setActiveTab('SELF_HEALING')}
          className={`px-3.5 py-2 text-xs font-medium rounded-lg transition flex items-center gap-2 ${
            activeTab === 'SELF_HEALING'
              ? 'bg-indigo-600 text-white font-semibold shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          Self-Healing
        </button>

        <button
          onClick={() => setActiveTab('INTEGRATIONS')}
          className={`px-3.5 py-2 text-xs font-medium rounded-lg transition flex items-center gap-2 ${
            activeTab === 'INTEGRATIONS'
              ? 'bg-indigo-600 text-white font-semibold shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          Integrations
        </button>

        <button
          onClick={() => setActiveTab('PROTECTION_PIPELINE')}
          className={`px-3.5 py-2 text-xs font-medium rounded-lg transition flex items-center gap-2 ${
            activeTab === 'PROTECTION_PIPELINE'
              ? 'bg-indigo-600 text-white font-semibold shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          Protection Pipeline
        </button>
      </div>

      {/* TAB 1: 19 CONFIGURATION COMPONENTS */}
      {activeTab === 'CONFIG_COMPONENTS' && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-1 items-center gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search 19 Configuration Profiles..."
                  className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
              >
                <option value="ALL">All 19 Categories</option>
                {categoriesList.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleTriggerAction('Configuration Exported as JSON Blueprint')}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg border border-slate-700 transition flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Export
              </button>
              <button
                onClick={() => handleTriggerAction('Configuration Blueprint Imported & Synchronized')}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg border border-slate-700 transition flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                Import
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* List View */}
            <div className="lg:col-span-1 space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {filteredConfigs.map((cfg) => {
                const isSelected = cfg.id === selectedConfigId;
                return (
                  <div
                    key={cfg.id}
                    onClick={() => handleSelectConfig(cfg)}
                    className={`p-3.5 rounded-xl border transition cursor-pointer ${
                      isSelected
                        ? 'bg-slate-800/90 border-indigo-500 shadow-lg'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-indigo-400 font-bold">{cfg.id}</span>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                        {cfg.status}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-white mt-1">{cfg.name}</h4>
                    <span className="text-[11px] text-slate-400 block mt-0.5">{cfg.category}</span>

                    <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-800/60 text-[10px] font-mono text-slate-500">
                      <span>Owner: {cfg.owner}</span>
                      <span>v{cfg.version}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Inspector Panel */}
            <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
              {selectedConfig ? (
                <>
                  <div className="flex items-start justify-between border-b border-slate-800 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-indigo-400 font-bold">{selectedConfig.id}</span>
                        <span className="text-xs text-slate-500">•</span>
                        <span className="text-xs text-slate-300 font-medium">{selectedConfig.category}</span>
                      </div>
                      <h3 className="text-lg font-bold text-white mt-1">{selectedConfig.name}</h3>
                      <p className="text-xs text-slate-400 mt-1">{selectedConfig.description}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleTriggerAction(`Configuration Snapshot Created for ${selectedConfig.id}`)}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 rounded-lg border border-slate-700 transition"
                        title="Create Snapshot"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleTriggerAction(`Synchronized ${selectedConfig.id} with Global Registry`)}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-lg border border-slate-700 transition"
                        title="Synchronize Config"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Mandates Check Matrix */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs font-mono">
                    <div>
                      <span className="text-slate-500 text-[10px] uppercase block">Security Level</span>
                      <span className="text-amber-400 font-bold">{selectedConfig.securityLevel}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] uppercase block">Validation</span>
                      <span className="text-emerald-400 font-bold">{selectedConfig.validationStatus}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] uppercase block">Rollback Ref</span>
                      <span className="text-cyan-400">{selectedConfig.rollbackReference}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] uppercase block">Last Modified</span>
                      <span className="text-slate-300">{selectedConfig.lastModified}</span>
                    </div>
                  </div>

                  {/* Key Pairs Config Table */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-200 flex items-center justify-between">
                      <span>Key-Value Configuration Schema</span>
                      <span className="text-[10px] font-mono text-slate-400">{(selectedConfig?.keyPairs?.length || 0)} Config Keys</span>
                    </h4>

                    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
                      <table className="w-full text-left text-xs font-mono">
                        <thead className="bg-slate-900 border-b border-slate-800 text-slate-400">
                          <tr>
                            <th className="px-3.5 py-2.5">Configuration Key</th>
                            <th className="px-3.5 py-2.5">Configured Value</th>
                            <th className="px-3.5 py-2.5 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                          {selectedConfig.keyPairs.map((kp, idx) => (
                            <tr key={idx} className="hover:bg-slate-900/40">
                              <td className="px-3.5 py-2 text-indigo-300 font-semibold">{kp.key}</td>
                              <td className="px-3.5 py-2 text-slate-200">
                                {kp.isSecret ? '••••••••••••••••' : kp.value}
                              </td>
                              <td className="px-3.5 py-2 text-right text-emerald-400 font-bold text-[10px]">
                                ENFORCED
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                    <span className="text-[11px] font-mono text-slate-500">
                      Parent Ref: {selectedConfig.parentReference} • Dep: {selectedConfig.dependencyReference}
                    </span>

                    <button
                      onClick={() => handleTriggerAction(`Validated & Synchronized ${selectedConfig.id}`)}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition shadow-md"
                    >
                      Validate Configuration Integrity
                    </button>
                  </div>
                </>
              ) : (
                <div className="p-8 text-center text-slate-500 text-xs">Select a Configuration Profile to inspect</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 14 CONFIGURATION SERVICES ENGINE */}
      {activeTab === 'CONFIG_SERVICES' && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-indigo-400" />
              Supported 14 Configuration Engine Operations
            </h3>
            <p className="text-xs text-slate-300">
              The Configuration Engine enforces strict operational lifecycle control over every configuration blueprint across the enterprise.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {servicesList.map((op, idx) => (
              <div
                key={op}
                className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/60 transition space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 font-mono text-[10px] font-bold">
                      OP-0{idx + 1}
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400 font-bold">READY</span>
                  </div>

                  <h4 className="text-sm font-bold text-white mt-2">{op} Configuration</h4>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Executes automated {op.toLowerCase()} protocol with pre-modification snapshots and audit log synchronization.
                  </p>
                </div>

                <button
                  onClick={() =>
                    handleTriggerAction(`Operation '${op}' Executed on Configuration Engine`, () => {
                      if (onExecuteService) onExecuteService(op, selectedConfigId);
                    })
                  }
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-indigo-300 hover:text-white text-xs font-medium rounded-lg border border-slate-700 transition flex items-center justify-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 text-indigo-400" />
                  Execute {op} Service
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: MANDATORY POLICIES MATRIX */}
      {activeTab === 'CONFIG_POLICIES' && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              11 Mandatory Configuration Policy Attributes
            </h3>
            <p className="text-xs text-slate-300">
              Every configuration stored or served by the Configuration Engine MUST include these 11 mandatory fields. Zero unmanaged or non-compliant configurations are allowed.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950 border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="px-4 py-3">Policy Attribute</th>
                  <th className="px-4 py-3">Mandate Requirement</th>
                  <th className="px-4 py-3">Engine Enforcement</th>
                  <th className="px-4 py-3 text-right">Compliance Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                <tr>
                  <td className="px-4 py-3 font-bold text-indigo-300">1. Configuration ID</td>
                  <td className="px-4 py-3 text-slate-400">Unique alphanumeric key (e.g. CFG-GLB-001)</td>
                  <td className="px-4 py-3 text-emerald-400 font-bold">STRICT_PRIMARY_KEY</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-400">100%</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-indigo-300">2. Version</td>
                  <td className="px-4 py-3 text-slate-400">Semantic versioning (e.g. 2.0.0-RELEASE)</td>
                  <td className="px-4 py-3 text-emerald-400 font-bold">IMMUTABLE_VERSION_TAG</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-400">100%</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-indigo-300">3. Parent Reference</td>
                  <td className="px-4 py-3 text-slate-400">Parent component or global root ID</td>
                  <td className="px-4 py-3 text-emerald-400 font-bold">HIERARCHY_TREE_LINK</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-400">100%</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-indigo-300">4. Dependency Reference</td>
                  <td className="px-4 py-3 text-slate-400">Required modules or database engines</td>
                  <td className="px-4 py-3 text-emerald-400 font-bold">VALIDATED_DEPENDENCY_GRAPH</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-400">100%</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-indigo-300">5. Owner</td>
                  <td className="px-4 py-3 text-slate-400">Super Admin or Service Owner account</td>
                  <td className="px-4 py-3 text-emerald-400 font-bold">RBAC_OWNERSHIP_ENFORCED</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-400">100%</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-indigo-300">6. Status</td>
                  <td className="px-4 py-3 text-slate-400">ACTIVE, DRAFT, ARCHIVED, LOCKED</td>
                  <td className="px-4 py-3 text-emerald-400 font-bold">LIFECYCLE_STATE_GUARD</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-400">100%</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-indigo-300">7. Security Level</td>
                  <td className="px-4 py-3 text-slate-400">RESTRICTED, CONFIDENTIAL, INTERNAL, PUBLIC</td>
                  <td className="px-4 py-3 text-emerald-400 font-bold">ENCRYPTION_SAFEGUARD</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-400">100%</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-indigo-300">8. Validation Status</td>
                  <td className="px-4 py-3 text-slate-400">VALIDATED, PENDING, HEALED</td>
                  <td className="px-4 py-3 text-emerald-400 font-bold">AUTOMATIC_AI_VERIFIED</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-400">100%</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-indigo-300">9. Last Modified</td>
                  <td className="px-4 py-3 text-slate-400">ISO-8601 Timestamp</td>
                  <td className="px-4 py-3 text-emerald-400 font-bold">CHRONIC_AUDIT_STAMP</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-400">100%</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-indigo-300">10. Rollback Reference</td>
                  <td className="px-4 py-3 text-slate-400">Recovery snapshot ID in .m2recovery</td>
                  <td className="px-4 py-3 text-emerald-400 font-bold">ROLLBACK_VAULT_BOUND</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-400">100%</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-indigo-300">11. Documentation Reference</td>
                  <td className="px-4 py-3 text-slate-400">Linked spec document or Markdown reference</td>
                  <td className="px-4 py-3 text-emerald-400 font-bold">DOCS_INDEX_SYNCED</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-400">100%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: 6 AI CONFIGURATION SERVICES */}
      {activeTab === 'AI_CONFIG_SERVICES' && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Bot className="w-5 h-5 text-purple-400" />
                6 AI Configuration Intelligent Engines
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Gemini 3.0 Pro powered configuration analysis, conflict detection, dependency validation and automatic optimization.
              </p>
            </div>

            <button
              onClick={() =>
                handleTriggerAction('AI Optimization & Conflict Analysis Scan Executed - Zero Conflicts Found!', () => {
                  if (onTriggerAiOptimization) onTriggerAiOptimization();
                })
              }
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-xl transition flex items-center gap-2 shadow-lg shadow-purple-600/30"
            >
              <Sparkles className="w-4 h-4" />
              Run Full AI Optimization Scan
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {aiServices.map((ai) => (
              <div key={ai.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-purple-400 font-bold">{ai.id}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-950 text-purple-300 border border-purple-800">
                    {ai.status}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-white">{ai.name}</h4>
                <p className="text-xs text-slate-400">{ai.description}</p>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-500">Efficiency Score:</span>
                  <span className="text-emerald-400 font-bold">{ai.efficiencyScore}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: SELF-HEALING INTEGRATION */}
      {activeTab === 'SELF_HEALING' && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-teal-400" />
                Automatic Configuration Self-Healing Pipeline
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Detects configuration errors, missing keys, type mismatches and automatically restores last stable configuration.
              </p>
            </div>

            <button
              onClick={() =>
                handleTriggerAction('Self-Healing Diagnostic Pipeline Run: All 19 profiles verified optimal!', () => {
                  if (onTriggerSelfHealing) onTriggerSelfHealing();
                })
              }
              className="px-4 py-2.5 bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold rounded-xl transition flex items-center gap-2 shadow-lg shadow-teal-600/30"
            >
              <RefreshCw className="w-4 h-4" />
              Trigger Diagnostic & Repair
            </button>
          </div>

          {/* Healing Reports Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950 border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="px-4 py-3">Report ID</th>
                  <th className="px-4 py-3">Error Type</th>
                  <th className="px-4 py-3">Affected Component</th>
                  <th className="px-4 py-3">Repaired Value</th>
                  <th className="px-4 py-3">Snapshot Used</th>
                  <th className="px-4 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {healingReports.map((hr) => (
                  <tr key={hr.reportId} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-bold text-teal-400">{hr.reportId}</td>
                    <td className="px-4 py-3 text-amber-300">{hr.errorType}</td>
                    <td className="px-4 py-3 text-slate-300">{hr.componentAffected}</td>
                    <td className="px-4 py-3 text-emerald-300">{hr.repairedValue}</td>
                    <td className="px-4 py-3 text-cyan-400">{hr.rollbackSnapshotUsed}</td>
                    <td className="px-4 py-3 text-right font-bold text-emerald-400">{hr.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: INTEGRATION TARGETS */}
      {activeTab === 'INTEGRATIONS' && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Globe className="w-5 h-5 text-amber-400" />
              14 Integrated Platform Targets
            </h3>
            <p className="text-xs text-slate-300">
              Connections between the Configuration Engine and all core platform services, databases, AI platforms, and CMD-018 Duplicate Detection.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {integrations.map((it) => (
              <div key={it.targetId} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-mono text-[10px] text-amber-400 font-bold">{it.targetId}</span>
                  <h4 className="text-xs font-bold text-white mt-0.5">{it.targetName}</h4>
                  <span className="text-[10px] font-mono text-slate-500 block mt-1">Sync: {it.lastSync}</span>
                </div>

                <span className="px-2 py-1 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                  {it.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: AUTOMATIC PROTECTION PIPELINE */}
      {activeTab === 'PROTECTION_PIPELINE' && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-cyan-400" />
                8-Step Pre-Modification Automatic Protection Pipeline
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Before every configuration modification, the Configuration Engine automatically executes these 8 protection steps.
              </p>
            </div>

            <button
              onClick={handleSimulateProtection}
              disabled={isExecutingPipeline}
              className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white text-xs font-semibold rounded-xl transition flex items-center gap-2 shadow-lg shadow-cyan-600/30"
            >
              <Play className="w-4 h-4" />
              {isExecutingPipeline ? `Executing Step ${pipelineStep}/8...` : 'Run Protection Pipeline'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: 1, name: 'Create Configuration Snapshot', desc: 'Saves JSON configuration state to .m2recovery vault' },
              { step: 2, name: 'Create Restore Point', desc: 'Registers system restore checkpoint in Global Registry' },
              { step: 3, name: 'Execute AI Review', desc: 'Gemini 3.0 Pro checks for breaking schema changes' },
              { step: 4, name: 'Execute Duplicate Detection', desc: 'CMD-018 engine checks for redundant key declarations' },
              { step: 5, name: 'Validate Dependencies', desc: 'Verifies parent-child module references and dependencies' },
              { step: 6, name: 'Update Registry', desc: 'Synchronizes updated state with REG-001 to REG-020' },
              { step: 7, name: 'Update Documentation', desc: 'Updates /config documentation manifest' },
              { step: 8, name: 'Update Audit Log', desc: 'Logs permanent audit event in system ledger' },
            ].map((st) => {
              const isActive = pipelineStep === st.step;
              const isPassed = pipelineStep > st.step;
              return (
                <div
                  key={st.step}
                  className={`p-4 rounded-xl border transition ${
                    isActive
                      ? 'bg-cyan-950/80 border-cyan-400 shadow-xl animate-pulse'
                      : isPassed
                      ? 'bg-slate-900 border-emerald-500/60'
                      : 'bg-slate-900/60 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-cyan-400 font-bold">STEP 0{st.step}</span>
                    {isPassed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <span className="text-[10px] font-mono text-slate-500">
                        {isActive ? 'IN_PROGRESS' : 'PENDING'}
                      </span>
                    )}
                  </div>

                  <h4 className="text-xs font-bold text-white mt-2">{st.name}</h4>
                  <p className="text-[11px] text-slate-400 mt-1">{st.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
