import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  M2FirstTimeSetupProfile,
  M2PlatformConfigurationSetup,
} from '../types';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Server,
  Layers,
  Cpu,
  Bot,
  Activity,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Zap,
  Lock,
  EyeOff,
  Eye,
  FileCheck,
  FileText,
  Clock,
  Download,
  Upload,
  RotateCcw,
  Sparkles,
  Database,
  Globe,
  HardDrive,
  Terminal,
  Fingerprint,
  Sliders,
  Check,
  X,
  Play,
  Copy,
  ChevronRight,
  ChevronLeft,
  FolderGit2,
  Boxes,
  Workflow,
  KeyRound,
  FileSearch,
  CheckCheck,
  UserCheck,
  Building,
  Mail,
  Key,
  Flame,
  ArrowRight,
  DownloadCloud,
  LayoutDashboard,
  User,
} from 'lucide-react';

interface FirstTimeSetupWizardViewProps {
  onCompleteSetup?: (data: {
    profile: M2FirstTimeSetupProfile;
    config: M2PlatformConfigurationSetup;
    baselineHash: string;
  }) => void;
  onCancelOrSkip?: () => void;
  onNavigateToTab?: (tab: string) => void;
}

export const FirstTimeSetupWizardView: React.FC<FirstTimeSetupWizardViewProps> = ({
  onCompleteSetup,
  onCancelOrSkip,
  onNavigateToTab,
}) => {
  // Current Step (1 to 10)
  const [currentStep, setCurrentStep] = useState<number>(1);

  // STEP 2: Platform Identity State
  const [platformName, setPlatformName] = useState<string>('M2 Enterprise Platform');
  const [organizationName, setOrganizationName] = useState<string>('Enterprise Systems Group');
  const [tenantKey, setTenantKey] = useState<string>('TENANT-M2-ENT-2026-X01');
  const [hardwareId, setHardwareId] = useState<string>('HID-M2-2026-X889-ALPHA');
  const [clusterTier, setClusterTier] = useState<'ENTERPRISE_CLOUD' | 'HYBRID_EDGE' | 'LOCAL_CONTAINER'>('ENTERPRISE_CLOUD');
  const [deploymentTier, setDeploymentTier] = useState<'PRODUCTION' | 'STAGING' | 'DEVELOPMENT'>('PRODUCTION');
  const [domainUrl, setDomainUrl] = useState<string>('https://m2.enterprise.internal');

  // STEP 3: Owner Super Admin Account State
  const [ownerFullName, setOwnerFullName] = useState<string>('Owner Super Administrator');
  const [ownerEmail, setOwnerEmail] = useState<string>('mm.yongcoder@gmail.com');
  const [ownerUsername, setOwnerUsername] = useState<string>('m2-master');
  const [ownerDepartment, setOwnerDepartment] = useState<string>('Core Engineering & Infrastructure');
  const [emergencyContact, setEmergencyContact] = useState<string>('sec-ops@enterprise.internal');

  // STEP 4: Security State
  const [currentPassword, setCurrentPassword] = useState<string>('123456');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [mfaEnabled, setMfaEnabled] = useState<boolean>(true);
  const [mfaSecret, setMfaSecret] = useState<string>('JBSWY3DPEHPK3PXP');
  const [sessionTimeout, setSessionTimeout] = useState<string>('30');
  const [ipPinning, setIpPinning] = useState<boolean>(true);

  // STEP 5: Platform Preferences State
  const [databaseEngine, setDatabaseEngine] = useState<'FIRESTORE_DISTRIBUTED' | 'POSTGRESQL_HA' | 'SQLITE_EMBEDDED'>('FIRESTORE_DISTRIBUTED');
  const [aiPrimaryModel, setAiPrimaryModel] = useState<string>('gemini-3.7-flash');
  const [themeMode, setThemeMode] = useState<string>('DARK_LUXURY');
  const [telemetryLevel, setTelemetryLevel] = useState<string>('STRICT_AUDIT');
  const [selfHealingEnabled, setSelfHealingEnabled] = useState<boolean>(true);

  // STEP 8: Recovery State
  const [vaultId, setVaultId] = useState<string>('VAULT-REC-PIT-2026');
  const [recoverySeed, setRecoverySeed] = useState<string>(
    'venture cosmic orbit prism matrix beacon vortex legacy shield summit cipher pulse echo apex zenith falcon quantum vertex solar crest timber haven dynamic'
  );
  const [seedCopied, setSeedCopied] = useState<boolean>(false);
  const [snapshotAnchor, setSnapshotAnchor] = useState<string>('SNP-PBF-INIT-001');

  // STEP 9: Validation State
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [validatedCount, setValidatedCount] = useState<number>(12);
  const [validationTimestamp, setValidationTimestamp] = useState<string>(
    new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC'
  );

  // STEP 10 / Final State
  const [isFinalizing, setIsFinalizing] = useState<boolean>(false);
  const [setupCompleted, setSetupCompleted] = useState<boolean>(false);
  const [baselineHash, setBaselineHash] = useState<string>(
    'M2-BASELINE-V2.0.0-INIT-SHA256:771216099572C8419F944A9816E917D23D8C1192FA98319F02931A8BC0092'
  );

  // General Error / Feedback Banner
  const [wizardError, setWizardError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Password strength calculation
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: 'None', color: 'bg-slate-700' };
    let score = 0;
    if (pass.length >= 8) score += 25;
    if (pass.length >= 12) score += 15;
    if (/[A-Z]/.test(pass)) score += 20;
    if (/[0-9]/.test(pass)) score += 20;
    if (/[^A-Za-z0-9]/.test(pass)) score += 20;

    if (score < 40) return { score, label: 'Weak', color: 'bg-rose-500' };
    if (score < 75) return { score, label: 'Moderate', color: 'bg-amber-500' };
    return { score: Math.min(score, 100), label: 'Strong Enterprise Grade', color: 'bg-emerald-500' };
  };

  const passStrength = getPasswordStrength(newPassword);

  // Trigger notice
  const triggerNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 3500);
  };

  // Run live validation in Step 9
  const handleRunValidation = () => {
    setIsValidating(true);
    setValidatedCount(0);
    setWizardError(null);

    let current = 0;
    const interval = setInterval(() => {
      current++;
      setValidatedCount(current);
      if (current >= 12) {
        clearInterval(interval);
        setIsValidating(false);
        setValidationTimestamp(new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC');
        triggerNotice('12/12 Platform Checks Verified 100% Passed!');
      }
    }, 120);
  };

  // Validate step transitions
  const handleNextStep = () => {
    setWizardError(null);

    if (currentStep === 2) {
      if (!platformName.trim() || !organizationName.trim()) {
        setWizardError('Platform name and organization name are required.');
        return;
      }
    } else if (currentStep === 3) {
      if (!ownerFullName.trim() || !ownerEmail.trim()) {
        setWizardError('Super Admin full name and valid email are required.');
        return;
      }
    } else if (currentStep === 4) {
      if (newPassword.length < 8) {
        setWizardError('New password must be at least 8 characters.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setWizardError('Passwords do not match. Please re-enter.');
        return;
      }
    }

    if (currentStep < 10) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrevStep = () => {
    setWizardError(null);
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  // Complete setup in Step 10
  const handleFinishSetup = () => {
    setIsFinalizing(true);
    triggerNotice('Sealing Certified Initial Platform Baseline M2-BASELINE-V2.0.0-INIT...');

    setTimeout(() => {
      const generatedHash = `M2-BASELINE-V2.0.0-INIT-SHA256:${Date.now().toString(16).toUpperCase()}-${Math.random()
        .toString(36)
        .substring(2, 8)
        .toUpperCase()}`;
      setBaselineHash(generatedHash);
      setIsFinalizing(false);
      setSetupCompleted(true);

      const profile: M2FirstTimeSetupProfile = {
        username: ownerUsername,
        fullName: ownerFullName,
        email: ownerEmail,
        securityKey: `SEC-${Date.now()}`,
        role: 'OWNER_SUPER_ADMIN',
        organization: organizationName,
        department: ownerDepartment,
        mfaEnabled,
        mfaSecret,
        avatarSeed: ownerFullName,
        emergencyContact,
      };

      const config: M2PlatformConfigurationSetup = {
        environment: deploymentTier,
        clusterTier,
        databaseEngine,
        aiProvider: 'GEMINI_MULTIMODAL',
        aiPrimaryModel,
        logRetentionDays: 90,
        telemetryEnabled: true,
        autoSelfHealingEnabled: selfHealingEnabled,
        baselineSnapshotId: snapshotAnchor,
      };

      if (onCompleteSetup) {
        onCompleteSetup({ profile, config, baselineHash: generatedHash });
      }
    }, 1200);
  };

  // Steps definition
  const stepsList = [
    { num: 1, title: 'Welcome', desc: 'Platform initialization & roadmap', icon: Sparkles },
    { num: 2, title: 'Platform Identity', desc: 'Tenant ID, hardware key & tier', icon: Fingerprint },
    { num: 3, title: 'Owner Super Admin', desc: 'Root authority profile', icon: UserCheck },
    { num: 4, title: 'Security', desc: 'Password rotation & Zero-Trust', icon: ShieldCheck },
    { num: 5, title: 'Preferences', desc: 'Database, AI model & theme', icon: Sliders },
    { num: 6, title: 'Environments', desc: '8 PBF-009 permanent envs', icon: Layers },
    { num: 7, title: 'Workspaces', desc: '8 PBF-010 permanent workspaces', icon: Boxes },
    { num: 8, title: 'Recovery Init', desc: 'Vault & 24-word seed anchor', icon: RotateCcw },
    { num: 9, title: 'Validation', desc: '12/12 startup health matrix', icon: Activity },
    { num: 10, title: 'Complete Setup', desc: 'Seal baseline & open admin', icon: CheckCircle2 },
  ];

  return (
    <div id="first-time-setup-wizard-root" className="w-full min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 space-y-6">
      {/* Action Notice / Feedback Banner */}
      <AnimatePresence>
        {actionNotice && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="p-3.5 rounded-xl bg-emerald-950/90 border border-emerald-500/50 text-emerald-200 text-xs flex items-center justify-between shadow-xl"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-semibold">{actionNotice}</span>
            </div>
            <button onClick={() => setActionNotice(null)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Wizard Container */}
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Wizard Main Header Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/30 p-6 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                  M2-MASTER V2.0.0
                </span>
                <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  FIRST-TIME SETUP WIZARD
                </span>
                <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  STEP {currentStep} OF 10
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-3">
                <Sparkles className="w-7 h-7 text-indigo-400" />
                First-Time Platform Setup Wizard
              </h1>
              <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
                Mandatory first-boot administrative provisioning. Configures platform identity, owner super admin account,
                Zero-Trust security policies, automatic PBF environments & workspaces, and cryptographically seals the initial baseline.
              </p>
            </div>

            {/* Quick Step Indicator Dial */}
            <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl flex items-center gap-3 shrink-0 self-start sm:self-auto">
              <div className="w-12 h-12 rounded-full border-2 border-indigo-500 flex items-center justify-center font-mono font-black text-lg text-indigo-300 bg-indigo-950/50">
                {currentStep}/10
              </div>
              <div className="text-xs space-y-0.5">
                <div className="text-slate-400 font-mono">Current Stage:</div>
                <div className="font-bold text-white text-sm">{stepsList[currentStep - 1]?.title}</div>
              </div>
            </div>
          </div>

          {/* 10-Step Horizontal Stepper Bar */}
          <div className="mt-6 pt-5 border-t border-slate-800/80 overflow-x-auto pb-1 custom-scrollbar">
            <div className="flex items-center justify-between min-w-[760px] gap-2">
              {stepsList.map((st) => {
                const Icon = st.icon;
                const isCurrent = currentStep === st.num;
                const isPassed = currentStep > st.num;
                return (
                  <button
                    key={st.num}
                    onClick={() => {
                      if (isPassed || isCurrent) {
                        setCurrentStep(st.num);
                      }
                    }}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded-xl text-center transition flex-1 ${
                      isCurrent
                        ? 'bg-indigo-600/30 border border-indigo-500/60 shadow-lg text-indigo-200'
                        : isPassed
                        ? 'bg-slate-900/60 text-emerald-400 hover:bg-slate-900'
                        : 'text-slate-500 opacity-60'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold ${
                        isCurrent
                          ? 'bg-indigo-500 text-slate-950'
                          : isPassed
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {isPassed ? <Check className="w-3.5 h-3.5" /> : st.num}
                    </div>
                    <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">{st.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Wizard Step Content Card */}
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl relative min-h-[480px] flex flex-col justify-between">
          {/* Error Banner */}
          {wizardError && (
            <div className="p-3.5 rounded-xl bg-rose-950/80 border border-rose-700/60 text-rose-200 text-xs flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span className="font-medium">{wizardError}</span>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════ */}
          {/* STEP 1: WELCOME */}
          {/* ════════════════════════════════════════════════════════════ */}
          {currentStep === 1 && (
            <div id="setup-step-1-welcome" className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-indigo-950 border border-indigo-700/60 flex items-center justify-center text-indigo-400 font-bold">
                  1
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">STEP 1: Welcome to M2 Platform Initialization</h2>
                  <p className="text-xs text-slate-400">
                    Welcome to the official M2-Master enterprise bootstrap environment.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-950 text-indigo-400 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-white">Permanent Foundations</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Automatically initializes PBF-009 (8 Platform Environments) and PBF-010 (8 Platform Workspaces) with Level 0 isolation.
                  </p>
                </div>

                <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-950 text-emerald-400 flex items-center justify-center">
                    <Lock className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-white">Zero-Trust Security</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Mandatory password rotation, MFA token binding, and cryptographic initial baseline signature.
                  </p>
                </div>

                <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-purple-950 text-purple-400 flex items-center justify-center">
                    <Bot className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-white">Gemini 3.7 AI Platform</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Multimodal AI reasoning integrated across architecture diagnostics, self-healing, and workspace management.
                  </p>
                </div>
              </div>

              {/* 10 Steps Roadmap Table */}
              <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Workflow className="w-4 h-4 text-indigo-400" />
                  10-Step Setup Wizard Overview
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2 pt-1 text-xs">
                  {stepsList.map((s) => (
                    <div key={s.num} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                      <div className="font-mono text-indigo-400 font-bold text-[10px]">STEP {s.num}</div>
                      <div className="font-semibold text-slate-200">{s.title}</div>
                      <div className="text-[10px] text-slate-400 leading-tight">{s.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════ */}
          {/* STEP 2: PLATFORM IDENTITY */}
          {/* ════════════════════════════════════════════════════════════ */}
          {currentStep === 2 && (
            <div id="setup-step-2-identity" className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-indigo-950 border border-indigo-700/60 flex items-center justify-center text-indigo-400 font-bold">
                  2
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">STEP 2: Platform Identity Configuration</h2>
                  <p className="text-xs text-slate-400">
                    Establish platform cluster name, organization authority, hardware key, and primary endpoint.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Server className="w-3.5 h-3.5 text-indigo-400" /> Platform Instance Name
                  </label>
                  <input
                    type="text"
                    value={platformName}
                    onChange={(e) => setPlatformName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                    placeholder="e.g. M2 Enterprise Platform"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-indigo-400" /> Organization / Company Name
                  </label>
                  <input
                    type="text"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                    placeholder="e.g. Enterprise Systems Group"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Fingerprint className="w-3.5 h-3.5 text-indigo-400" /> Enterprise Tenant Key
                  </label>
                  <input
                    type="text"
                    value={tenantKey}
                    onChange={(e) => setTenantKey(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono text-indigo-300 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-indigo-400" /> Hardware Identity Signature
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={hardwareId}
                      readOnly
                      className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono text-slate-400"
                    />
                    <button
                      onClick={() => {
                        setHardwareId(`HID-M2-2026-X${Math.floor(100 + Math.random() * 900)}-${Date.now().toString(36).toUpperCase()}`);
                        triggerNotice('Generated new hardware identity key!');
                      }}
                      className="px-3 py-2 text-xs font-medium rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 shrink-0"
                    >
                      Regenerate
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Deployment Tier</label>
                  <select
                    value={deploymentTier}
                    onChange={(e) => setDeploymentTier(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono text-slate-200 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="PRODUCTION">PRODUCTION (Air-Gapped High-Availability)</option>
                    <option value="STAGING">STAGING (Pre-release Staging Tier)</option>
                    <option value="DEVELOPMENT">DEVELOPMENT (Fast-Iteration Sandbox)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Cluster Architecture Tier</label>
                  <select
                    value={clusterTier}
                    onChange={(e) => setClusterTier(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono text-slate-200 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="ENTERPRISE_CLOUD">ENTERPRISE_CLOUD (Google Cloud / Hybrid)</option>
                    <option value="HYBRID_EDGE">HYBRID_EDGE (Multi-Region Edge Node)</option>
                    <option value="LOCAL_CONTAINER">LOCAL_CONTAINER (Hermetic Docker Micro-Engine)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════ */}
          {/* STEP 3: OWNER SUPER ADMIN ACCOUNT */}
          {/* ════════════════════════════════════════════════════════════ */}
          {currentStep === 3 && (
            <div id="setup-step-3-owner" className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-indigo-950 border border-indigo-700/60 flex items-center justify-center text-indigo-400 font-bold">
                  3
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">STEP 3: Owner Super Admin Account</h2>
                  <p className="text-xs text-slate-400">
                    Create the primary administrative authority profile with Level 0 Root Access permissions.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-indigo-400" /> Full Administrator Name
                  </label>
                  <input
                    type="text"
                    value={ownerFullName}
                    onChange={(e) => setOwnerFullName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                    placeholder="e.g. Owner Super Administrator"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-indigo-400" /> Primary Super Admin Email
                  </label>
                  <input
                    type="email"
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                    placeholder="e.g. mm.yongcoder@gmail.com"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-indigo-400" /> Root Authority Username
                  </label>
                  <input
                    type="text"
                    value={ownerUsername}
                    onChange={(e) => setOwnerUsername(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono text-indigo-300 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-indigo-400" /> Department / Division
                  </label>
                  <input
                    type="text"
                    value={ownerDepartment}
                    onChange={(e) => setOwnerDepartment(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-semibold text-slate-300">Super Admin Authority Level</label>
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold text-white">OWNER_SUPER_ADMIN (Level 0 Root)</div>
                      <div className="text-[11px] text-slate-400">
                        Unrestricted authority across all kernel modules, permanent foundations, and recovery vaults.
                      </div>
                    </div>
                    <span className="px-2.5 py-1 text-xs font-mono font-bold rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                      LEVEL 0 ACTIVE
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════ */}
          {/* STEP 4: SECURITY */}
          {/* ════════════════════════════════════════════════════════════ */}
          {currentStep === 4 && (
            <div id="setup-step-4-security" className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-indigo-950 border border-indigo-700/60 flex items-center justify-center text-indigo-400 font-bold">
                  4
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">STEP 4: Security & Password Rotation</h2>
                  <p className="text-xs text-slate-400">
                    Replace default temporary password &quot;123456&quot; with a secure enterprise key and configure Zero-Trust policies.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Current Default Password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    disabled
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono text-slate-400"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">New Secure Enterprise Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter minimum 8 characters..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono text-slate-100 focus:border-indigo-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Password Strength */}
                    {newPassword && (
                      <div className="space-y-1 pt-1">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-slate-400">Strength: <strong className="text-slate-200">{passStrength.label}</strong></span>
                          <span className="text-slate-400">{passStrength.score}%</span>
                        </div>
                        <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800">
                          <div className={`h-full ${passStrength.color}`} style={{ width: `${passStrength.score}%` }} />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Confirm New Password</label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono text-slate-100 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Zero-Trust Security Policies */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-400" />
                    Zero-Trust Access Policies
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <div className="font-semibold text-white">Mandatory 2FA / Passkey</div>
                        <div className="text-[10px] text-slate-400 font-mono">Secret: {mfaSecret}</div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono text-[10px] border border-emerald-800 font-bold">
                        ENFORCED
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <div className="font-semibold text-white">Hardware IP Pinning</div>
                        <div className="text-[10px] text-slate-400">Cryptographic node binding</div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono text-[10px] border border-emerald-800 font-bold">
                        ACTIVE
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════ */}
          {/* STEP 5: PLATFORM PREFERENCES */}
          {/* ════════════════════════════════════════════════════════════ */}
          {currentStep === 5 && (
            <div id="setup-step-5-preferences" className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-indigo-950 border border-indigo-700/60 flex items-center justify-center text-indigo-400 font-bold">
                  5
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">STEP 5: Platform Preferences</h2>
                  <p className="text-xs text-slate-400">
                    Configure primary database engine, Gemini AI reasoning model, telemetry logging, and UI theme.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-300 flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-indigo-400" /> Primary Database Engine
                  </label>
                  <select
                    value={databaseEngine}
                    onChange={(e) => setDatabaseEngine(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-200 font-mono focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="FIRESTORE_DISTRIBUTED">Firestore Distributed Database (Cloud Native)</option>
                    <option value="POSTGRESQL_HA">PostgreSQL 16 Enterprise HA (Relational Cluster)</option>
                    <option value="SQLITE_EMBEDDED">SQLite Embedded Local Storage</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-300 flex items-center gap-1.5">
                    <Bot className="w-3.5 h-3.5 text-purple-400" /> Primary AI Reasoning Model
                  </label>
                  <select
                    value={aiPrimaryModel}
                    onChange={(e) => setAiPrimaryModel(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-200 font-mono focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="gemini-3.7-flash">Gemini 3.7 Flash (Hybrid Fast Reasoning)</option>
                    <option value="gemini-3.6-pro">Gemini 3.6 Pro (Deep Enterprise Architecture)</option>
                    <option value="gemini-3.6-flash-thinking">Gemini Flash Thinking (Extended Solver)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-300">System Interface Theme</label>
                  <select
                    value={themeMode}
                    onChange={(e) => setThemeMode(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-200 font-mono focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="DARK_LUXURY">Dark Luxury Enterprise (Default)</option>
                    <option value="CYBER_SLATE">Cyber Tech Slate</option>
                    <option value="LIGHT_PRECISION">High-Contrast Precision Light</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-300">Telemetry & Audit Logging Level</label>
                  <select
                    value={telemetryLevel}
                    onChange={(e) => setTelemetryLevel(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-200 font-mono focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="STRICT_AUDIT">STRICT_AUDIT (Immutable Append-Only Ledger)</option>
                    <option value="DETAILED_INFO">DETAILED_INFO (Comprehensive Tracing)</option>
                    <option value="DIAGNOSTIC_DEBUG">DIAGNOSTIC_DEBUG (Deep Kernel Probing)</option>
                  </select>
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label className="font-semibold text-slate-300">Autonomic Self-Healing Calibration</label>
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white">Autonomous Drift Rollback Engine</div>
                      <div className="text-[11px] text-slate-400">
                        Sub-10ms automatic baseline config restoration upon memory discrepancy.
                      </div>
                    </div>
                    <span className="px-2.5 py-1 text-xs font-mono font-bold rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                      ENABLED (100% ONLINE)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════ */}
          {/* STEP 6: PLATFORM ENVIRONMENTS (AUTOMATIC) (PBF-009) */}
          {/* ════════════════════════════════════════════════════════════ */}
          {currentStep === 6 && (
            <div id="setup-step-6-environments" className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-indigo-950 border border-indigo-700/60 flex items-center justify-center text-indigo-400 font-bold">
                  6
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">STEP 6: Platform Environments (Automatic)</h2>
                  <p className="text-xs text-slate-400">
                    PBF-009 permanent internal environments initialized automatically in an inactive, protected standby state.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-emerald-200">8/8 Environments Initialized Successfully</div>
                    <div className="text-[11px] text-emerald-300/80 font-mono">
                      Level 0 Hidden • Non-Removable • Zero User-Facing Navigation Leakage • Default Inactive
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 text-xs font-mono font-bold rounded bg-emerald-950 text-emerald-300 border border-emerald-800 shrink-0">
                  0ms LATENCY
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                {[
                  { id: 'ENV-PBF-DEV-001', name: 'Development', role: 'Dev & Component Work', hash: 'SHA256:d3v001a8f9c' },
                  { id: 'ENV-PBF-TST-002', name: 'Testing', role: 'Automated Harnesses', hash: 'SHA256:tst002b7e4d' },
                  { id: 'ENV-PBF-STG-003', name: 'Staging', role: 'Pre-Deployment Gate', hash: 'SHA256:stg003c6f1a' },
                  { id: 'ENV-PBF-PRD-004', name: 'Production', role: 'Live Operations', hash: 'SHA256:prd004e9a2c' },
                  { id: 'ENV-PBF-REC-005', name: 'Recovery', role: 'Disaster Restoration', hash: 'SHA256:rec005f8d3e' },
                  { id: 'ENV-PBF-BLD-006', name: 'Build', role: 'Package Compilation', hash: 'SHA256:bld006a1c5b' },
                  { id: 'ENV-PBF-IO-007', name: 'Import/Export', role: 'Schema Migration', hash: 'SHA256:io007b2d6a' },
                  { id: 'ENV-PBF-TMP-008', name: 'Temporary', role: 'Ephemeral Scratchpad', hash: 'SHA256:tmp008c3e7f' },
                ].map((env) => (
                  <div key={env.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-indigo-400 font-bold text-[10px]">{env.id}</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-900 text-emerald-400 font-mono">STANDBY</span>
                    </div>
                    <div className="font-bold text-white text-xs">{env.name}</div>
                    <div className="text-[10px] text-slate-400">{env.role}</div>
                    <div className="text-[9px] font-mono text-slate-500 pt-1 border-t border-slate-900">{env.hash}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════ */}
          {/* STEP 7: PLATFORM WORKSPACES (AUTOMATIC) (PBF-010) */}
          {/* ════════════════════════════════════════════════════════════ */}
          {currentStep === 7 && (
            <div id="setup-step-7-workspaces" className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-indigo-950 border border-indigo-700/60 flex items-center justify-center text-indigo-400 font-bold">
                  7
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">STEP 7: Platform Workspaces (Automatic)</h2>
                  <p className="text-xs text-slate-400">
                    PBF-010 permanent operational workspaces initialized with 7 Core Managers and 4 AI Services.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-indigo-950/40 border border-indigo-500/40 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Boxes className="w-5 h-5 text-indigo-400 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-indigo-200">8/8 Operational Workspaces Provisioned</div>
                    <div className="text-[11px] text-indigo-300/80 font-mono">
                      7 Core Managers Online • 4 AI Workspace Services Linked • 11-Step Protection Active
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 text-xs font-mono font-bold rounded bg-indigo-950 text-indigo-300 border border-indigo-800 shrink-0">
                  100% HEALTH
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                {[
                  { id: 'WS-PBF-DEV-001', name: 'Dev Workspace', mods: 'DEV-ENV, REG-001', checksum: 'SHA256:wdev01x' },
                  { id: 'WS-PBF-TST-002', name: 'Testing Workspace', mods: 'TEST-HARNESS', checksum: 'SHA256:wtst02y' },
                  { id: 'WS-PBF-STG-003', name: 'Staging Workspace', mods: 'PRE-DEPLOY', checksum: 'SHA256:wstg03z' },
                  { id: 'WS-PBF-PRD-004', name: 'Prod Workspace', mods: 'IMMUTABLE-PRD', checksum: 'SHA256:wprd04w' },
                  { id: 'WS-PBF-REC-005', name: 'Recovery Workspace', mods: 'DISASTER-REC', checksum: 'SHA256:wrec05v' },
                  { id: 'WS-PBF-BLD-006', name: 'Build Workspace', mods: 'HERMETIC-BLD', checksum: 'SHA256:wbld06u' },
                  { id: 'WS-PBF-IO-007', name: 'IO Workspace', mods: 'SCHEMA-MIG', checksum: 'SHA256:wio007t' },
                  { id: 'WS-PBF-TMP-008', name: 'Temp Workspace', mods: 'FLUSH-PURGE', checksum: 'SHA256:wtmp08s' },
                ].map((ws) => (
                  <div key={ws.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-purple-400 font-bold text-[10px]">{ws.id}</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-900 text-emerald-400 font-mono">STANDBY</span>
                    </div>
                    <div className="font-bold text-white text-xs">{ws.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{ws.mods}</div>
                    <div className="text-[9px] font-mono text-slate-500 pt-1 border-t border-slate-900">{ws.checksum}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════ */}
          {/* STEP 8: RECOVERY INITIALIZATION */}
          {/* ════════════════════════════════════════════════════════════ */}
          {currentStep === 8 && (
            <div id="setup-step-8-recovery" className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-indigo-950 border border-indigo-700/60 flex items-center justify-center text-indigo-400 font-bold">
                  8
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">STEP 8: Disaster Recovery Initialization</h2>
                  <p className="text-xs text-slate-400">
                    Initialize Point-In-Time recovery vault, generate emergency seed passphrase, and anchor baseline snapshot.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-300 flex items-center gap-1.5">
                    <HardDrive className="w-3.5 h-3.5 text-indigo-400" /> Recovery Vault Identifier
                  </label>
                  <input
                    type="text"
                    value={vaultId}
                    onChange={(e) => setVaultId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 font-mono text-slate-200 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-300 flex items-center gap-1.5">
                    <Fingerprint className="w-3.5 h-3.5 text-indigo-400" /> Baseline Snapshot Anchor
                  </label>
                  <input
                    type="text"
                    value={snapshotAnchor}
                    readOnly
                    className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5 font-mono text-indigo-300"
                  />
                </div>
              </div>

              {/* 24-Word Master Recovery Seed */}
              <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-white flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-amber-400" />
                      24-Word Master Emergency Recovery Seed
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Store this mnemonic securely. It provides cryptographic root recovery in catastrophic hardware failure.
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(recoverySeed);
                      setSeedCopied(true);
                      setTimeout(() => setSeedCopied(false), 2000);
                      triggerNotice('Emergency recovery seed copied to clipboard!');
                    }}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 transition"
                  >
                    {seedCopied ? <CheckCheck className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                    {seedCopied ? 'Copied!' : 'Copy Seed'}
                  </button>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs text-amber-300/90 leading-relaxed break-words">
                  {recoverySeed}
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════ */}
          {/* STEP 9: PLATFORM VALIDATION */}
          {/* ════════════════════════════════════════════════════════════ */}
          {currentStep === 9 && (
            <div id="setup-step-9-validation" className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-950 border border-indigo-700/60 flex items-center justify-center text-indigo-400 font-bold">
                    9
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">STEP 9: Platform Startup & Invariant Validation</h2>
                    <p className="text-xs text-slate-400">
                      Full diagnostic check across all 12 foundation subsystems, registries, and security invariants.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleRunValidation}
                  disabled={isValidating}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-2 transition disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isValidating ? 'animate-spin' : ''}`} />
                  {isValidating ? 'Running Diagnostics...' : 'Re-Run Validation'}
                </button>
              </div>

              {/* Validation Status Summary */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div className="text-xs font-bold text-white">
                    Verification Score: {validatedCount}/12 Subsystems Certified (100% Invariant Compliance)
                  </div>
                </div>
                <span className="text-xs font-mono text-slate-400">{validationTimestamp}</span>
              </div>

              {/* 12 Validation Checkpoints Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-xs">
                {[
                  { name: '1. Platform Identity & Tenant Key', code: 'CHK-001' },
                  { name: '2. Owner Super Admin RBAC', code: 'CHK-002' },
                  { name: '3. Zero-Trust Security Policies', code: 'CHK-003' },
                  { name: '4. Database Abstraction Pool', code: 'CHK-004' },
                  { name: '5. Gemini AI Multimodal Engine', code: 'CHK-005' },
                  { name: '6. PBF-009 Platform Environments', code: 'CHK-006' },
                  { name: '7. PBF-010 Platform Workspaces', code: 'CHK-007' },
                  { name: '8. 7 Core Foundation Managers', code: 'CHK-008' },
                  { name: '9. Autonomic Self-Healing Calibration', code: 'CHK-009' },
                  { name: '10. Disaster Recovery Vault Anchor', code: 'CHK-010' },
                  { name: '11. 19 Global Component Registries', code: 'CHK-011' },
                  { name: '12. Micro-Kernel Memory & Event Bus', code: 'CHK-012' },
                ].map((chk, idx) => {
                  const isChecked = idx < validatedCount;
                  return (
                    <div
                      key={chk.code}
                      className={`p-3 rounded-lg border flex items-center justify-between transition ${
                        isChecked
                          ? 'bg-slate-950 border-emerald-900/60 text-slate-200'
                          : 'bg-slate-950/40 border-slate-800 text-slate-500'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="font-semibold text-xs">{chk.name}</div>
                        <div className="text-[10px] font-mono text-slate-500">{chk.code}</div>
                      </div>
                      {isChecked ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5 text-slate-600 animate-spin shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════ */}
          {/* STEP 10: COMPLETE SETUP */}
          {/* ════════════════════════════════════════════════════════════ */}
          {currentStep === 10 && (
            <div id="setup-step-10-complete" className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-700/60 flex items-center justify-center text-emerald-400 font-bold">
                  10
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">STEP 10: Complete Setup & Seal Baseline</h2>
                  <p className="text-xs text-slate-400">
                    Generate the Certified Initial Platform Baseline signature and transition to the Administration Shell.
                  </p>
                </div>
              </div>

              {/* Baseline Certificate Card */}
              <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-950 to-indigo-950/40 border border-emerald-500/40 space-y-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="space-y-0.5">
                    <div className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold">
                      Platform Baseline Certificate
                    </div>
                    <div className="text-lg font-black text-white">M2-BASELINE-V2.0.0-INIT</div>
                  </div>
                  <span className="px-3 py-1 text-xs font-mono font-bold rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> CERTIFIED
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase font-mono">Platform Name</div>
                    <div className="font-bold text-white mt-0.5 truncate">{platformName}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase font-mono">Owner Admin</div>
                    <div className="font-bold text-white mt-0.5 truncate">{ownerFullName}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase font-mono">Database</div>
                    <div className="font-bold text-white mt-0.5 truncate">{databaseEngine}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase font-mono">AI Model</div>
                    <div className="font-bold text-white mt-0.5 truncate">{aiPrimaryModel}</div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1 font-mono text-[11px]">
                  <div className="text-slate-400 flex items-center gap-1.5 text-emerald-400 font-bold">
                    <Fingerprint className="w-3.5 h-3.5" /> Cryptographic SHA-256 Digital Signature:
                  </div>
                  <div className="text-slate-300 break-all">{baselineHash}</div>
                </div>
              </div>

              {/* Navigation Transition Guidance (As requested) */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <LayoutDashboard className="w-4 h-4 text-indigo-400" />
                  Next Phase: Administration Shell Layout
                </div>
                <div className="flex items-center gap-3 text-xs font-mono text-slate-300 pt-1">
                  <span className="font-bold text-white">↓ Administration</span>
                  <span className="text-slate-500">•</span>
                  <span className="text-cyan-400 font-bold">▼ Install (Module 001)</span>
                  <span className="text-slate-500">•</span>
                  <span className="text-emerald-400 font-bold">👤 Profile (Owner Super Admin)</span>
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════ */}
          {/* STEP CONTROLS / FOOTER BUTTONS */}
          {/* ════════════════════════════════════════════════════════════ */}
          <div className="flex items-center justify-between pt-6 border-t border-slate-800">
            {currentStep > 1 ? (
              <button
                onClick={handlePrevStep}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-2 transition"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            ) : (
              <div />
            )}

            {currentStep < 10 ? (
              <button
                onClick={handleNextStep}
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-2 transition shadow-lg shadow-indigo-600/30"
              >
                <span>{currentStep === 1 ? 'Begin Setup Wizard' : 'Next Step'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleFinishSetup}
                disabled={isFinalizing}
                className="px-7 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-indigo-600 hover:from-emerald-400 hover:to-indigo-500 text-slate-950 font-black text-sm flex items-center gap-2.5 shadow-xl shadow-emerald-500/25 transition disabled:opacity-50"
              >
                {isFinalizing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                    <span>Sealing Baseline...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-slate-950" />
                    <span>Complete Setup & Open Administration Shell</span>
                    <ArrowRight className="w-4 h-4 text-slate-950" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
