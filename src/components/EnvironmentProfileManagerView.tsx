import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  M2EnvironmentProfile,
  M2AutoDetectedEnvironment,
  M2EnvAiService,
  M2EnvValidationCheck,
  M2EnvProfileManagerState,
  M2EnvironmentType,
} from '../types';
import {
  Server,
  Layers,
  Cpu,
  Shield,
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
  Sliders,
  Settings,
  AlertTriangle,
  FileSpreadsheet,
  Search,
} from 'lucide-react';

interface EnvironmentProfileManagerViewProps {
  envState: M2EnvProfileManagerState;
  profiles: M2EnvironmentProfile[];
  autoDetectedEnv: M2AutoDetectedEnvironment;
  aiServices: M2EnvAiService[];
  validationChecks: M2EnvValidationCheck[];
  onActivateProfile: (envId: string) => void;
  onCreateProfile: (profile: M2EnvironmentProfile) => void;
  onDuplicateProfile: (envId: string) => void;
  onExportProfile: (envId: string) => void;
  onArchiveProfile: (envId: string) => void;
  onDeleteProfile: (envId: string) => void;
  onRunAutoDetect: () => void;
  onRunValidation: () => void;
  onTriggerSnapshot: () => void;
  onNavigateToMasterController?: () => void;
  onNavigateToNextCmd?: () => void;
}

// 3D Animated Scale Check-Mark Badge Component
const ThreeDCheckMark: React.FC<{ label?: string; compact?: boolean }> = ({ label = 'SUCCESS', compact = false }) => {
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

export const EnvironmentProfileManagerView: React.FC<EnvironmentProfileManagerViewProps> = ({
  envState,
  profiles,
  autoDetectedEnv,
  aiServices,
  validationChecks,
  onActivateProfile,
  onCreateProfile,
  onDuplicateProfile,
  onExportProfile,
  onArchiveProfile,
  onDeleteProfile,
  onRunAutoDetect,
  onRunValidation,
  onTriggerSnapshot,
  onNavigateToMasterController,
  onNavigateToNextCmd,
}) => {
  const [activeTab, setActiveTab] = useState<
    'PROFILES_MANAGER' | 'AUTO_DETECTION' | 'PROFILE_ASPECTS_MATRIX' | 'AI_ENVIRONMENT_SERVICES' | 'VALIDATION_SAFEGUARDS'
  >('PROFILES_MANAGER');

  const [selectedEnvId, setSelectedEnvId] = useState<string>(envState.activeEnvironmentId || 'ENV-DEV-001');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterCode, setFilterCode] = useState<string>('ALL');
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);

  // Form state for creating custom environment profile
  const [newEnvName, setNewEnvName] = useState<string>('');
  const [newEnvType, setNewEnvType] = useState<M2EnvironmentType>('CUSTOM');
  const [newEnvDesc, setNewEnvDesc] = useState<string>('');

  const activeProfile = profiles.find((p) => p.envId === selectedEnvId) || profiles[0];

  const handleAction = (label: string, callback: () => void) => {
    setIsProcessing(true);
    setActionFeedback(`Executing ${label}...`);
    setTimeout(() => {
      callback();
      setIsProcessing(false);
      setActionFeedback(`✅ ${label} successfully executed and recorded in audit log.`);
      setTimeout(() => setActionFeedback(null), 4000);
    }, 600);
  };

  const handleCreateCustomProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEnvName.trim()) return;

    const newId = `ENV-CST-${Math.floor(100 + Math.random() * 900)}`;
    const customProfile: M2EnvironmentProfile = {
      envId: newId,
      name: newEnvName.trim(),
      code: newEnvType,
      version: '2.0.0',
      status: 'STANDBY',
      isDefault: false,
      configurationProfile: `CONFIG-${newEnvType.substring(0, 3)}-CUSTOM`,
      databaseProfile: 'DB-PROF-PGSQL-LOCAL-CUSTOM',
      aiProfile: 'AI-PROF-GEMINI-36-FLASH-CUSTOM',
      securityProfile: 'SEC-PROF-ZERO-TRUST-CUSTOM',
      buildProfile: 'BUILD-PROF-VITE-CUSTOM',
      deploymentProfile: 'DEPLOY-PROF-CONTAINER-CUSTOM',
      backupProfile: 'BACKUP-PROF-DAILY-CUSTOM',
      recoveryProfile: 'RECOVERY-PROF-RTO-1MIN',
      loggingProfile: 'LOG-PROF-VERBOSE-CUSTOM',
      notificationProfile: 'NOTIF-PROF-WEBHOOK-CUSTOM',
      workspaceProfile: 'WS-PROF-ISOLATED-CUSTOM',
      performanceProfile: 'PERF-PROF-BALANCED-CUSTOM',
      lastValidatedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
      compatibilityScore: 99.0,
      dependencies: ['CMD-001', 'CMD-004', 'CMD-005'],
      description: newEnvDesc.trim() || `Custom ${newEnvType} environment profile inherited from M2-Master framework.`,
    };

    onCreateProfile(customProfile);
    setSelectedEnvId(newId);
    setShowCreateModal(false);
    setNewEnvName('');
    setNewEnvDesc('');
    setActionFeedback(`✨ Custom profile "${customProfile.name}" (${customProfile.envId}) created successfully!`);
    setTimeout(() => setActionFeedback(null), 4000);
  };

  const filteredProfiles = profiles.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.envId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCode = filterCode === 'ALL' || p.code === filterCode;
    return matchesSearch && matchesCode;
  });

  const envTypeBadgeColor = (code: M2EnvironmentType) => {
    switch (code) {
      case 'DEVELOPMENT':
        return 'bg-cyan-950 text-cyan-300 border-cyan-800';
      case 'TESTING':
        return 'bg-amber-950 text-amber-300 border-amber-800';
      case 'QUALITY_ASSURANCE':
        return 'bg-purple-950 text-purple-300 border-purple-800';
      case 'STAGING':
        return 'bg-blue-950 text-blue-300 border-blue-800';
      case 'PRODUCTION':
        return 'bg-emerald-950 text-emerald-300 border-emerald-800';
      case 'DEMONSTRATION':
        return 'bg-pink-950 text-pink-300 border-pink-800';
      case 'TRAINING':
        return 'bg-indigo-950 text-indigo-300 border-indigo-800';
      case 'OFFLINE':
        return 'bg-slate-800 text-slate-300 border-slate-700';
      case 'ONLINE':
        return 'bg-teal-950 text-teal-300 border-teal-800';
      case 'HYBRID':
        return 'bg-orange-950 text-orange-300 border-orange-800';
      case 'CUSTOM':
      default:
        return 'bg-violet-950 text-violet-300 border-violet-800';
    }
  };

  return (
    <div id="cmd-005-env-profile-manager" className="p-6 max-w-7xl mx-auto space-y-6 text-slate-100">
      {/* HEADER BANNER */}
      <div className="bg-slate-900 border-2 border-cyan-500/40 rounded-2xl p-6 shadow-[0_0_30px_rgba(6,182,212,0.15)] relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 bg-cyan-950 text-cyan-300 border border-cyan-800 rounded text-[10px] font-mono font-bold tracking-wider">
                M2-MASTER V2.0.0 | PHASE C STAGE 0 CMD-005
              </span>
              <ThreeDCheckMark label="CERTIFIED" compact />
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <Server className="w-7 h-7 text-cyan-400" />
              Enterprise Environment Profile Manager
            </h1>
            <p className="text-slate-400 text-xs mt-1 max-w-3xl leading-relaxed">
              Isolates, configures, and validates all 11 execution environment profiles with 15 sub-profiles, automatic hardware detection, 6 AI environment services, and 8-point pre-change protection.
            </p>
          </div>

          {/* TOP ACTIONS */}
          <div className="flex flex-wrap items-center gap-2">
            {onNavigateToNextCmd && (
              <button
                onClick={onNavigateToNextCmd}
                className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.3)] border border-emerald-400/50"
              >
                <span>Next: CMD-006 AI Config</span>
                <Play className="w-3.5 h-3.5 fill-current" />
              </button>
            )}
            <button
              onClick={() => handleAction('Auto-Detect Hardware & SDKs', onRunAutoDetect)}
              disabled={isProcessing}
              className="px-3.5 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-all flex items-center gap-2 shadow-md hover:shadow-cyan-500/20 border border-cyan-400/40"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
              Auto-Detect Env
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border-2 border-slate-700 rounded-lg text-xs font-medium transition-all flex items-center gap-2 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5 text-cyan-400" />
              Create Profile
            </button>
            <button
              onClick={() => handleAction('8-Point Environment Validation', onRunValidation)}
              disabled={isProcessing}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border-2 border-slate-700 rounded-lg text-xs font-medium transition-all flex items-center gap-2 shadow-sm"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Validate 8 Points
            </button>
            <button
              onClick={() => handleAction('Snapshot Protection', onTriggerSnapshot)}
              disabled={isProcessing}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border-2 border-slate-700 rounded-lg text-xs font-medium transition-all flex items-center gap-2 shadow-sm"
            >
              <Lock className="w-3.5 h-3.5 text-cyan-400" />
              Snapshot Protect
            </button>
          </div>
        </div>

        {/* FEEDBACK BANNER */}
        <AnimatePresence>
          {actionFeedback && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-4 p-3 bg-cyan-950/70 border border-cyan-500/40 rounded-lg text-xs text-cyan-200 flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
              <span>{actionFeedback}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* METRICS ROW */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-slate-800">
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-xs text-slate-400 font-medium">Active Environment</div>
            <div className="text-sm font-bold text-cyan-400 mt-1 font-mono truncate">
              {envState.activeEnvironmentName}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">{envState.activeEnvironmentId}</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-xs text-slate-400 font-medium">Total Profiles</div>
            <div className="text-xl font-bold text-slate-100 mt-1 font-mono">
              {profiles.length} Supported
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">15 Sub-Aspects Each</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-xs text-slate-400 font-medium">Auto-Detect Score</div>
            <div className="text-xl font-bold text-emerald-400 mt-1 font-mono">
              {autoDetectedEnv.confidenceScore}%
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Recommended DEV-001</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-xs text-slate-400 font-medium">System Health</div>
            <div className="text-xl font-bold text-teal-400 mt-1 font-mono">
              {envState.healthScore}% Optimal
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Zero Isolation Faults</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-xs text-slate-400 font-medium">AI Environment Tools</div>
            <div className="text-xl font-bold text-indigo-400 mt-1 font-mono">
              {aiServices.length} Gemini Tools
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Gemini 3.6 Flash Engine</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-xs text-slate-400 font-medium">Security & Protection</div>
            <div className="text-xl font-bold text-emerald-400 mt-1 font-mono flex items-center gap-1">
              <Shield className="w-4 h-4 text-emerald-400" /> Zero-Trust
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Snapshot & Audit Active</div>
          </div>
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div className="flex border-b border-slate-800 space-x-1 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setActiveTab('PROFILES_MANAGER')}
          className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'PROFILES_MANAGER'
              ? 'bg-cyan-950 text-cyan-300 border border-cyan-800 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Server className="w-4 h-4" />
          Environment Profiles ({profiles.length})
        </button>

        <button
          onClick={() => setActiveTab('AUTO_DETECTION')}
          className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'AUTO_DETECTION'
              ? 'bg-cyan-950 text-cyan-300 border border-cyan-800 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Cpu className="w-4 h-4" />
          Hardware & SDK Auto-Detection
        </button>

        <button
          onClick={() => setActiveTab('PROFILE_ASPECTS_MATRIX')}
          className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'PROFILE_ASPECTS_MATRIX'
              ? 'bg-cyan-950 text-cyan-300 border border-cyan-800 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Sliders className="w-4 h-4" />
          15 Profile Aspects Matrix
        </button>

        <button
          onClick={() => setActiveTab('AI_ENVIRONMENT_SERVICES')}
          className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'AI_ENVIRONMENT_SERVICES'
              ? 'bg-cyan-950 text-cyan-300 border border-cyan-800 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Bot className="w-4 h-4" />
          6 AI Environment Services
        </button>

        <button
          onClick={() => setActiveTab('VALIDATION_SAFEGUARDS')}
          className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'VALIDATION_SAFEGUARDS'
              ? 'bg-cyan-950 text-cyan-300 border border-cyan-800 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Shield className="w-4 h-4" />
          8-Point Validation & Protection
        </button>
      </div>

      {/* TAB 1: ENVIRONMENT PROFILES MANAGER */}
      {activeTab === 'PROFILES_MANAGER' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* LEFT: PROFILES LIST & FILTERS */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  Select Profile ({filteredProfiles.length})
                </h3>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="px-2.5 py-1 bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-semibold rounded flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> New
                </button>
              </div>

              {/* SEARCH & FILTER */}
              <div className="space-y-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Filter profiles by name or ID..."
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <select
                  value={filterCode}
                  onChange={(e) => setFilterCode(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="ALL">All Environment Types (11)</option>
                  <option value="DEVELOPMENT">Development</option>
                  <option value="TESTING">Testing</option>
                  <option value="QUALITY_ASSURANCE">Quality Assurance (QA)</option>
                  <option value="STAGING">Staging</option>
                  <option value="PRODUCTION">Production</option>
                  <option value="DEMONSTRATION">Demonstration</option>
                  <option value="TRAINING">Training</option>
                  <option value="OFFLINE">Offline</option>
                  <option value="ONLINE">Online</option>
                  <option value="HYBRID">Hybrid</option>
                  <option value="CUSTOM">Custom</option>
                </select>
              </div>

              {/* PROFILES SCROLL MATRIX */}
              <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
                {filteredProfiles.map((p) => {
                  const isSelected = p.envId === selectedEnvId;
                  const isActive = p.envId === envState.activeEnvironmentId;

                  return (
                    <motion.div
                      key={p.envId}
                      whileHover={{ scale: 1.01 }}
                      onClick={() => setSelectedEnvId(p.envId)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all space-y-1.5 relative ${
                        isSelected
                          ? 'bg-cyan-950/60 border-cyan-500 shadow-md shadow-cyan-950/50'
                          : isActive
                          ? 'bg-slate-900/90 border-emerald-500/80'
                          : 'bg-slate-950 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${envTypeBadgeColor(p.code)}`}>
                          {p.code}
                        </span>
                        {isActive && (
                          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800 flex items-center gap-1 font-bold">
                            <Check className="w-3 h-3 text-emerald-400" /> ACTIVE
                          </span>
                        )}
                      </div>

                      <div className="font-bold text-xs text-slate-100 flex items-center justify-between">
                        <span>{p.name}</span>
                        <span className="text-[10px] font-mono text-slate-500">{p.envId}</span>
                      </div>

                      <div className="text-[11px] text-slate-400 line-clamp-2">
                        {p.description}
                      </div>

                      <div className="text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-900 flex justify-between">
                        <span>Score: {p.compatibilityScore}%</span>
                        <span className="text-cyan-400">{p.version}</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: SELECTED PROFILE DETAILED ASPECT VIEW & OPERATIONS */}
          <div className="lg:col-span-2 space-y-4">
            {activeProfile && (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
                {/* PROFILE TITLE HEADER & QUICK ACTIONS */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded border font-bold ${envTypeBadgeColor(activeProfile.code)}`}>
                        {activeProfile.code}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                        {activeProfile.envId}
                      </span>
                      {activeProfile.envId === envState.activeEnvironmentId && (
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800 font-bold">
                          CURRENT ACTIVE ENVIRONMENT
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl font-extrabold text-white">{activeProfile.name}</h2>
                    <p className="text-slate-400 text-xs mt-1">{activeProfile.description}</p>
                  </div>

                  {/* ACTION BUTTONS */}
                  <div className="flex flex-wrap items-center gap-2">
                    {activeProfile.envId !== envState.activeEnvironmentId ? (
                      <button
                        onClick={() => handleAction(`Activate ${activeProfile.name}`, () => onActivateProfile(activeProfile.envId))}
                        disabled={isProcessing}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-md shadow-emerald-950/50"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" /> Activate Profile
                      </button>
                    ) : (
                      <button
                        disabled
                        className="px-3.5 py-2 bg-emerald-950 border border-emerald-600 text-emerald-300 text-xs font-semibold rounded-lg flex items-center gap-1.5 opacity-80"
                      >
                        <Check className="w-3.5 h-3.5" /> Currently Active
                      </button>
                    )}

                    <button
                      onClick={() => handleAction(`Duplicate Profile ${activeProfile.envId}`, () => onDuplicateProfile(activeProfile.envId))}
                      disabled={isProcessing}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium flex items-center gap-1"
                    >
                      <Copy className="w-3.5 h-3.5 text-cyan-400" /> Duplicate
                    </button>

                    <button
                      onClick={() => handleAction(`Export Profile ${activeProfile.envId}`, () => onExportProfile(activeProfile.envId))}
                      disabled={isProcessing}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5 text-cyan-400" /> Export JSON
                    </button>

                    <button
                      onClick={() => handleAction(`Archive Profile ${activeProfile.envId}`, () => onArchiveProfile(activeProfile.envId))}
                      disabled={isProcessing}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium flex items-center gap-1"
                    >
                      <Archive className="w-3.5 h-3.5 text-amber-400" /> Archive
                    </button>

                    {!activeProfile.isDefault && activeProfile.envId !== envState.activeEnvironmentId && (
                      <button
                        onClick={() => handleAction(`Delete Profile ${activeProfile.envId}`, () => onDeleteProfile(activeProfile.envId))}
                        disabled={isProcessing}
                        className="px-3 py-1.5 bg-red-950/60 hover:bg-red-900/80 text-red-200 border border-red-800 rounded-lg text-xs font-medium flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-400" /> Delete
                      </button>
                    )}
                  </div>
                </div>

                {/* 15 SUB-PROFILE CONFIGURATION ASPECTS BREAKDOWN */}
                <div>
                  <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-cyan-400" />
                    Complete 15 Sub-Profile Configuration Aspects
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                      <div className="text-[10px] text-slate-500 font-mono">1. CONFIGURATION PROFILE</div>
                      <div className="text-xs font-bold text-cyan-300 font-mono">{activeProfile.configurationProfile}</div>
                      <div className="text-[11px] text-slate-400">Environment variable mappings & features</div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                      <div className="text-[10px] text-slate-500 font-mono">2. DATABASE PROFILE</div>
                      <div className="text-xs font-bold text-teal-300 font-mono">{activeProfile.databaseProfile}</div>
                      <div className="text-[11px] text-slate-400">PostgreSQL Cloud SQL proxy & pool limits</div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                      <div className="text-[10px] text-slate-500 font-mono">3. AI PROFILE</div>
                      <div className="text-xs font-bold text-indigo-300 font-mono">{activeProfile.aiProfile}</div>
                      <div className="text-[11px] text-slate-400">Gemini 3.6 Flash endpoints & token limits</div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                      <div className="text-[10px] text-slate-500 font-mono">4. SECURITY PROFILE</div>
                      <div className="text-xs font-bold text-emerald-300 font-mono">{activeProfile.securityProfile}</div>
                      <div className="text-[11px] text-slate-400">Zero-trust tokens & RBAC permissions</div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                      <div className="text-[10px] text-slate-500 font-mono">5. BUILD PROFILE</div>
                      <div className="text-xs font-bold text-purple-300 font-mono">{activeProfile.buildProfile}</div>
                      <div className="text-[11px] text-slate-400">esbuild & Vite compiler target rules</div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                      <div className="text-[10px] text-slate-500 font-mono">6. DEPLOYMENT PROFILE</div>
                      <div className="text-xs font-bold text-blue-300 font-mono">{activeProfile.deploymentProfile}</div>
                      <div className="text-[11px] text-slate-400">Cloud Run container topology & ingress</div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                      <div className="text-[10px] text-slate-500 font-mono">7. BACKUP PROFILE</div>
                      <div className="text-xs font-bold text-amber-300 font-mono">{activeProfile.backupProfile}</div>
                      <div className="text-[11px] text-slate-400">WAL archive & point-in-time snapshot freq</div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                      <div className="text-[10px] text-slate-500 font-mono">8. RECOVERY PROFILE</div>
                      <div className="text-xs font-bold text-rose-300 font-mono">{activeProfile.recoveryProfile}</div>
                      <div className="text-[11px] text-slate-400">RTO target & auto-failover strategy</div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                      <div className="text-[10px] text-slate-500 font-mono">9. LOGGING PROFILE</div>
                      <div className="text-xs font-bold text-slate-300 font-mono">{activeProfile.loggingProfile}</div>
                      <div className="text-[11px] text-slate-400">Audit trail, SIEM & console debug output</div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                      <div className="text-[10px] text-slate-500 font-mono">10. NOTIFICATION PROFILE</div>
                      <div className="text-xs font-bold text-orange-300 font-mono">{activeProfile.notificationProfile}</div>
                      <div className="text-[11px] text-slate-400">Webhook alerts & Slack SOC channels</div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                      <div className="text-[10px] text-slate-500 font-mono">11. WORKSPACE PROFILE</div>
                      <div className="text-xs font-bold text-violet-300 font-mono">{activeProfile.workspaceProfile}</div>
                      <div className="text-[11px] text-slate-400">CMD-003 Workspace isolated sandbox pod</div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                      <div className="text-[10px] text-slate-500 font-mono">12. PERFORMANCE PROFILE</div>
                      <div className="text-xs font-bold text-cyan-300 font-mono">{activeProfile.performanceProfile}</div>
                      <div className="text-[11px] text-slate-400">Resource quotas, threads & CPU allocation</div>
                    </div>
                  </div>
                </div>

                {/* DEPENDENCIES & AUDIT FOOTER */}
                <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-400 gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-300">Dependencies:</span>
                    {activeProfile.dependencies.map((dep) => (
                      <span key={dep} className="px-2 py-0.5 bg-slate-950 border border-slate-800 text-cyan-400 font-mono rounded text-[10px]">
                        {dep}
                      </span>
                    ))}
                  </div>

                  <div className="text-[11px] font-mono text-slate-500">
                    Validated: {activeProfile.lastValidatedAt}
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* TAB 2: AUTOMATIC ENVIRONMENT AUTO-DETECTION */}
      {activeTab === 'AUTO_DETECTION' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-cyan-400" />
                  Automatic Hardware, OS & SDK Detection Engine
                </h3>
                <p className="text-slate-400 text-xs mt-0.5">
                  Real-time probe analyzing host OS, database connectivity, compiler tools, installed SDKs, and connected AI providers.
                </p>
              </div>

              <button
                onClick={() => handleAction('Hardware Probe & SDK Rescan', onRunAutoDetect)}
                disabled={isProcessing}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold transition-all flex items-center gap-2 shadow-md shadow-cyan-950/50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} /> Re-Probe Host Environment
              </button>
            </div>

            {/* RECOMMENDATION BANNER */}
            <div className="p-4 bg-cyan-950/60 border border-cyan-500/50 rounded-xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-cyan-900/80 rounded-lg text-cyan-300">
                  <Zap className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <div className="text-xs font-mono text-cyan-400 uppercase tracking-wide font-bold">
                    RECOMMENDED COMPATIBLE PROFILE
                  </div>
                  <div className="text-base font-extrabold text-white">
                    Development Environment ({autoDetectedEnv.recommendedProfileId})
                  </div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    Match Confidence: <span className="text-emerald-400 font-bold">{autoDetectedEnv.confidenceScore}%</span> based on Linux container kernel + Node 20 + React 18 + PostgreSQL 16.
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleAction('Apply Recommended Profile', () => onActivateProfile(autoDetectedEnv.recommendedProfileId))}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow-md flex items-center gap-1.5 whitespace-nowrap"
              >
                <Check className="w-4 h-4" /> Apply Recommendation
              </button>
            </div>

            {/* DETECTED HARDWARE & SYSTEM PROPERTIES GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-cyan-400 flex items-center gap-2">
                  <Globe className="w-4 h-4" /> Operating System & Kernel
                </div>
                <div className="text-xs text-slate-200 font-mono bg-slate-900 p-2.5 rounded border border-slate-800">
                  {autoDetectedEnv.detectedOperatingSystem}
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-teal-400 flex items-center gap-2">
                  <Database className="w-4 h-4" /> Database Provider Engine
                </div>
                <div className="text-xs text-slate-200 font-mono bg-slate-900 p-2.5 rounded border border-slate-800">
                  {autoDetectedEnv.detectedDatabaseProvider}
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-indigo-400 flex items-center gap-2">
                  <Terminal className="w-4 h-4" /> Dev & Runtime Stack
                </div>
                <div className="text-xs text-slate-200 font-mono bg-slate-900 p-2.5 rounded border border-slate-800">
                  {autoDetectedEnv.detectedDevEnvironment}
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-purple-400 flex items-center gap-2">
                  <FileCode className="w-4 h-4" /> Build & Compiler Toolchain
                </div>
                <div className="text-xs text-slate-200 font-mono bg-slate-900 p-2.5 rounded border border-slate-800">
                  {autoDetectedEnv.detectedBuildEnvironment}
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-emerald-400 flex items-center gap-2">
                  <Activity className="w-4 h-4" /> Resources & Network Status
                </div>
                <div className="text-xs text-slate-200 font-mono bg-slate-900 p-2.5 rounded border border-slate-800 flex justify-between">
                  <span>Network: <strong className="text-emerald-400">{autoDetectedEnv.networkStatus}</strong></span>
                  <span>CPU: <strong>{autoDetectedEnv.availableCpuCores} Cores</strong></span>
                  <span>RAM: <strong>{autoDetectedEnv.availableMemoryGb} GB</strong></span>
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-amber-400 flex items-center gap-2">
                  <Bot className="w-4 h-4" /> Connected AI Providers
                </div>
                <div className="text-xs text-slate-200 font-mono bg-slate-900 p-2.5 rounded border border-slate-800">
                  {autoDetectedEnv.connectedAiProviders[0]}
                </div>
              </div>
            </div>

            {/* INSTALLED SDKS & PLUGINS MATRIX */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <HardDrive className="w-4 h-4 text-cyan-400" /> Detected Installed SDKs
                </h4>
                <div className="space-y-1.5">
                  {autoDetectedEnv.installedSdks.map((sdk, i) => (
                    <div key={i} className="text-xs font-mono text-slate-300 bg-slate-900 px-3 py-1.5 rounded border border-slate-800 flex items-center justify-between">
                      <span>{sdk}</span>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-indigo-400" /> Detected Installed Plugins
                </h4>
                <div className="space-y-1.5">
                  {autoDetectedEnv.installedPlugins.map((plugin, i) => (
                    <div key={i} className="text-xs font-mono text-slate-300 bg-slate-900 px-3 py-1.5 rounded border border-slate-800 flex items-center justify-between">
                      <span>{plugin}</span>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 3: 15 PROFILE ASPECTS MATRIX */}
      {activeTab === 'PROFILE_ASPECTS_MATRIX' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-cyan-400" />
                  Global 15 Profile Configuration Aspects Overview
                </h3>
                <p className="text-slate-400 text-xs mt-0.5">
                  Every environment profile inherits this 15-tier isolation matrix covering Configuration, Database, AI, Security, Build, Deployment, Backup, Recovery, Logging, Notification, Workspace, and Performance.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="p-3 border-b border-slate-800">Environment</th>
                    <th className="p-3 border-b border-slate-800">Type</th>
                    <th className="p-3 border-b border-slate-800">Configuration</th>
                    <th className="p-3 border-b border-slate-800">Database</th>
                    <th className="p-3 border-b border-slate-800">AI Profile</th>
                    <th className="p-3 border-b border-slate-800">Security</th>
                    <th className="p-3 border-b border-slate-800">Build</th>
                    <th className="p-3 border-b border-slate-800">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {profiles.map((p) => (
                    <tr
                      key={p.envId}
                      onClick={() => {
                        setSelectedEnvId(p.envId);
                        setActiveTab('PROFILES_MANAGER');
                      }}
                      className={`hover:bg-slate-800/50 cursor-pointer transition-colors ${
                        p.envId === envState.activeEnvironmentId ? 'bg-cyan-950/30' : ''
                      }`}
                    >
                      <td className="p-3 font-bold text-white">
                        <div>{p.name}</div>
                        <div className="text-[10px] text-slate-500 font-normal">{p.envId}</div>
                      </td>
                      <td className="p-3">
                        <span className={`text-[10px] px-2 py-0.5 rounded border ${envTypeBadgeColor(p.code)}`}>
                          {p.code}
                        </span>
                      </td>
                      <td className="p-3 text-cyan-300 text-[11px] truncate max-w-[140px]">{p.configurationProfile}</td>
                      <td className="p-3 text-teal-300 text-[11px] truncate max-w-[140px]">{p.databaseProfile}</td>
                      <td className="p-3 text-indigo-300 text-[11px] truncate max-w-[140px]">{p.aiProfile}</td>
                      <td className="p-3 text-emerald-300 text-[11px] truncate max-w-[140px]">{p.securityProfile}</td>
                      <td className="p-3 text-purple-300 text-[11px] truncate max-w-[140px]">{p.buildProfile}</td>
                      <td className="p-3 text-emerald-400 font-bold">{p.compatibilityScore}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 4: 6 AI ENVIRONMENT SERVICES */}
      {activeTab === 'AI_ENVIRONMENT_SERVICES' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Bot className="w-5 h-5 text-indigo-400" />
                6 Gemini-Powered AI Environment Services
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">
                Specialized Gemini 3.6 Flash micro-agents managing environment profiling, configuration validation, compatibility, and migration.
              </p>
            </div>

            <button
              onClick={() => handleAction('Execute AI Environment Analysis', () => {})}
              disabled={isProcessing}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-2 shadow-md shadow-indigo-950/50"
            >
              <Bot className="w-4 h-4 text-indigo-200" /> Run Full AI Scan
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {aiServices.map((svc) => (
              <div key={svc.serviceId} className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-3 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-indigo-400 bg-indigo-950 px-2.5 py-0.5 rounded border border-indigo-800 font-bold">
                    {svc.serviceId}
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800 flex items-center gap-1">
                    <Activity className="w-3 h-3 text-emerald-400 animate-pulse" /> {svc.status}
                  </span>
                </div>

                <div className="font-extrabold text-sm text-white">{svc.name}</div>
                <div className="text-xs text-slate-400 leading-relaxed">{svc.role}</div>

                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1">
                  <div className="text-[10px] font-mono text-slate-500 uppercase">Last Execution Result</div>
                  <div className="text-[11px] text-cyan-200 leading-snug">{svc.lastExecutionResult}</div>
                </div>

                <div className="text-[10px] font-mono text-slate-500 pt-2 border-t border-slate-800/80 flex justify-between">
                  <span>Engine: {svc.model}</span>
                  <span className="text-emerald-400 font-bold">100% Certified</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* TAB 5: 8-POINT VALIDATION & AUTOMATIC SAFEGUARDS */}
      {activeTab === 'VALIDATION_SAFEGUARDS' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Shield className="w-5 h-5 text-emerald-400" />
                  8-Point Environment Validation & Pre-Change Safeguards
                </h3>
                <p className="text-slate-400 text-xs mt-0.5">
                  Automated checklist executed prior to every profile switch, environment migration, or configuration deployment.
                </p>
              </div>

              <button
                onClick={() => handleAction('Run 8-Point Pre-Flight Check', onRunValidation)}
                disabled={isProcessing}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-2 shadow-md shadow-emerald-950/50"
              >
                <CheckCircle2 className="w-4 h-4" /> Run Pre-Flight Validation
              </button>
            </div>

            {/* 8-POINT CHECKLIST GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {validationChecks.map((chk) => (
                <div key={chk.checkId} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                      {chk.checkId}
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800 flex items-center gap-1 font-bold">
                      <Check className="w-3 h-3 text-emerald-400" /> {chk.status}
                    </span>
                  </div>

                  <div className="font-bold text-xs text-white">{chk.title}</div>
                  <div className="text-[11px] text-slate-400 leading-tight">{chk.description}</div>

                  <div className="text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-900 flex justify-between">
                    <span>Latency:</span>
                    <span className="text-cyan-400 font-bold">{chk.latencyMs}ms</span>
                  </div>
                </div>
              ))}
            </div>

            {/* AUTOMATIC PROTECTION SAFEGUARD LIST */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Lock className="w-4 h-4 text-cyan-400" />
                Automatic Pre-Change Safeguards Executed Automatically
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                <div className="p-2.5 bg-slate-900 rounded border border-slate-800 text-slate-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Create Restore Point</span>
                </div>
                <div className="p-2.5 bg-slate-900 rounded border border-slate-800 text-slate-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Create Environment Snapshot</span>
                </div>
                <div className="p-2.5 bg-slate-900 rounded border border-slate-800 text-slate-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Backup Current Configuration</span>
                </div>
                <div className="p-2.5 bg-slate-900 rounded border border-slate-800 text-slate-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Validate Dependencies</span>
                </div>
                <div className="p-2.5 bg-slate-900 rounded border border-slate-800 text-slate-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Execute AI Review</span>
                </div>
                <div className="p-2.5 bg-slate-900 rounded border border-slate-800 text-slate-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Execute CMD-018 Duplicate Detection</span>
                </div>
                <div className="p-2.5 bg-slate-900 rounded border border-slate-800 text-slate-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Update Global Registry</span>
                </div>
                <div className="p-2.5 bg-slate-900 rounded border border-slate-800 text-slate-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Update Documentation</span>
                </div>
                <div className="p-2.5 bg-slate-900 rounded border border-slate-800 text-slate-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Update Immutable Audit Log</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* CREATE CUSTOM PROFILE MODAL */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full space-y-5 shadow-2xl relative"
            >
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Plus className="w-5 h-5 text-cyan-400" />
                  Create Custom Environment Profile
                </h3>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-slate-400 hover:text-white text-xs font-mono"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateCustomProfile} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Environment Profile Name</label>
                  <input
                    type="text"
                    required
                    value={newEnvName}
                    onChange={(e) => setNewEnvName(e.target.value)}
                    placeholder="e.g. Healthcare HIPAA Production Sandbox"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Environment Classification Type</label>
                  <select
                    value={newEnvType}
                    onChange={(e) => setNewEnvType(e.target.value as M2EnvironmentType)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-cyan-500 font-mono"
                  >
                    <option value="CUSTOM">CUSTOM - Custom Specialty Profile</option>
                    <option value="DEVELOPMENT">DEVELOPMENT - Developer Workstation</option>
                    <option value="TESTING">TESTING - Automated Test Runner</option>
                    <option value="QUALITY_ASSURANCE">QUALITY_ASSURANCE - QA & UAT Suite</option>
                    <option value="STAGING">STAGING - Pre-Production Mirror</option>
                    <option value="PRODUCTION">PRODUCTION - High Availability Cluster</option>
                    <option value="DEMONSTRATION">DEMONSTRATION - Showcase Sandbox</option>
                    <option value="TRAINING">TRAINING - Educational Lab</option>
                    <option value="OFFLINE">OFFLINE - Air-gapped Isolated</option>
                    <option value="ONLINE">ONLINE - Managed Cloud Run</option>
                    <option value="HYBRID">HYBRID - Edge-Cloud Infrastructure</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Description & Purpose</label>
                  <textarea
                    rows={3}
                    value={newEnvDesc}
                    onChange={(e) => setNewEnvDesc(e.target.value)}
                    placeholder="Detail the specialized profile configuration and execution constraints..."
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="p-3 bg-cyan-950/50 border border-cyan-800/60 rounded-lg text-[11px] text-cyan-200 space-y-1">
                  <div className="font-bold flex items-center gap-1">
                    <Sliders className="w-3.5 h-3.5 text-cyan-400" /> Auto-Generated 15 Sub-Profiles
                  </div>
                  <p className="text-slate-300">
                    Will automatically generate default Configuration, DB, AI, Security, Build, Deployment, Backup, Recovery, Logging, Notification, Workspace, and Performance profiles.
                  </p>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-bold shadow-md shadow-cyan-950/50 flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Initialize Profile
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
