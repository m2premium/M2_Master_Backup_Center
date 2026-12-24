import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  Award,
  Ban,
  Bot,
  Box,
  Boxes,
  Camera,
  CheckCircle,
  CheckCircle2,
  Clock,
  Compass,
  Copy,
  Cpu,
  Database,
  Download,
  Eye,
  FileCheck,
  FileCode,
  FileText,
  Fingerprint,
  Flame,
  GitBranch,
  GitCommit,
  GitMerge,
  Globe,
  HardDrive,
  History,
  Info,
  Key,
  Layers,
  Layout,
  Lock,
  Package,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Stethoscope,
  Terminal,
  Upload,
  UserCheck,
  Wrench,
  XCircle,
  Zap,
} from 'lucide-react';

interface Gvr005VersionManagementPolicyViewProps {
  onTriggerVersionAction?: (transitionType: string, assetId: string, targetVersion: string) => void;
}

export const Gvr005VersionManagementPolicyView: React.FC<Gvr005VersionManagementPolicyViewProps> = ({
  onTriggerVersionAction,
}) => {
  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'semver-rules'
    | 'automated-pipeline'
    | 'prohibitions'
    | 'interactive-simulator'
  >('overview');

  const [copied, setCopied] = useState(false);

  // Interactive Simulator State
  const [selectedAsset, setSelectedAsset] = useState<string>('CMD-001');
  const [currentVersion, setCurrentVersion] = useState<string>('2.0.0');
  const [transitionType, setTransitionType] = useState<'MAJOR' | 'MINOR' | 'PATCH'>('MINOR');
  const [customReason, setCustomReason] = useState<string>('Routine capability expansion per Blueprint roadmap');
  const [isSimulating, setIsSimulating] = useState(false);
  const [activePipelineStep, setActivePipelineStep] = useState<number>(-1);
  const [simulationLogs, setSimulationLogs] = useState<string[]>([
    '[GVR-005 INITIALIZED] Enterprise Version Management Policy Engine loaded & active.',
    '[SEMVER LOCK] Semantic versioning state verified across all 14 Global Registries.',
    '[INVARIANT] Every version mutation must pass all 11 Automatic Safety Gates.',
    '[PROHIBITION GUARD] Sequence skipper and duplicate version detector online.',
  ]);

  // Compute calculated target version
  const calculateTargetVersion = (base: string, type: 'MAJOR' | 'MINOR' | 'PATCH') => {
    const clean = base.replace(/^v/i, '');
    const parts = clean.split('.').map((p) => parseInt(p, 10) || 0);
    while (parts.length < 3) parts.push(0);

    if (type === 'MAJOR') {
      return `v${parts[0] + 1}.0.0`;
    } else if (type === 'MINOR') {
      return `v${parts[0]}.${parts[1] + 1}.0`;
    } else {
      return `v${parts[0]}.${parts[1]}.${parts[2] + 1}`;
    }
  };

  const calculatedNextVersion = calculateTargetVersion(currentVersion, transitionType);

  // 11 Automatic Safety Gates
  const safetyGates = [
    {
      id: 'GATE-01',
      name: 'Update Version Registry',
      icon: GitBranch,
      color: 'emerald',
      desc: 'Registers new semantic version entry, timestamps release, locks immutable version checksum.',
    },
    {
      id: 'GATE-02',
      name: 'Update Documentation',
      icon: FileText,
      color: 'blue',
      desc: 'Synchronizes API markdown docs, changelog notes, schema specifications, and release briefs.',
    },
    {
      id: 'GATE-03',
      name: 'Update Dependency Registry',
      icon: Layers,
      color: 'indigo',
      desc: 'Re-evaluates DAG dependency matrix, updates version pins, validates upstream compatibility.',
    },
    {
      id: 'GATE-04',
      name: 'Execute AI Review',
      icon: Sparkles,
      color: 'purple',
      desc: 'Runs AST code pattern inspection, vulnerability scanning, and semantic regression audit.',
    },
    {
      id: 'GATE-05',
      name: 'Execute Duplicate Detection',
      icon: Search,
      color: 'cyan',
      desc: 'Scans all platform registries to guarantee zero duplicate version numbers or conflicting hashes.',
    },
    {
      id: 'GATE-06',
      name: 'Execute Architecture Validation',
      icon: Layout,
      color: 'amber',
      desc: 'Verifies M2-Master micro-kernel compliance, modular isolation, and boundary integrity.',
    },
    {
      id: 'GATE-07',
      name: 'Execute Security Validation',
      icon: ShieldCheck,
      color: 'emerald',
      desc: 'Validates cryptographic signatures, permission tiers, and zero credential exposure.',
    },
    {
      id: 'GATE-08',
      name: 'Execute Self-Healing Verification',
      icon: Stethoscope,
      color: 'teal',
      desc: 'Simulates cold boot and recovery triggers to guarantee self-repair capability on faults.',
    },
    {
      id: 'GATE-09',
      name: 'Generate Audit Log',
      icon: Clock,
      color: 'rose',
      desc: 'Emits certified immutable audit event to /dev/m2_version_audit with administrator signature.',
    },
    {
      id: 'GATE-10',
      name: 'Create Snapshot',
      icon: Camera,
      color: 'amber',
      desc: 'Captures full point-in-time state of the asset prior to version state mutation.',
    },
    {
      id: 'GATE-11',
      name: 'Create Restore Point',
      icon: RotateCcw,
      color: 'red',
      desc: 'Binds rollback handle into Recovery Registry for instant single-click rollbacks.',
    },
  ];

  // 4 Prohibitions
  const prohibitions = [
    {
      id: 'PROHIB-01',
      title: 'Duplicate Version Numbers',
      rule: 'No two assets or releases may share the exact same version string within any registered asset scope.',
      enforcement: 'Immediate abort; duplicate registry entry blocked by cryptographic hash collisions.',
    },
    {
      id: 'PROHIB-02',
      title: 'Skipping Version Sequence',
      rule: 'Semantic version increments must follow deterministic sequences (e.g., 2.0.0 cannot jump to 4.0.0 without intermediate or authorized major milestones).',
      enforcement: 'Sequence validator blocks untracked tier skipping and enforces sequential release increments.',
    },
    {
      id: 'PROHIB-03',
      title: 'Untracked Version Changes',
      rule: 'Code or config mutations without corresponding semantic version bumps and registry updates are strictly forbidden.',
      enforcement: 'File integrity monitors trigger auto-quarantine upon detecting unauthorized checksum drift.',
    },
    {
      id: 'PROHIB-04',
      title: 'Direct Replacement Without Registry Update',
      rule: 'Replacing an asset package or service binary without atomic Version Registry synchronization is prohibited.',
      enforcement: 'Atomic transaction locks prevent asset replacement until Version and Audit Registries commit.',
    },
  ];

  const fullGvr005PolicyText = `══════════════════════════════════════════════════════════════════════
M2-MASTER V2.0.0

GLOBAL GOVERNING RULES

GVR UPDATE

VERSION MANAGEMENT POLICY

Rule ID:
GVR-005

Status:
PERMANENT

══════════════════════════════════════════════════════

PURPOSE

Establish a single enterprise standard for
Version Management throughout M2-Master.

This rule applies to all Permanent Foundations,
Modules, Sub-Modules, Components, Applications,
Packages, Themes, Plugins, Commands and Future
Platform Assets.

══════════════════════════════════════════════════════

VERSION MANAGEMENT RULES

MAJOR VERSION

Examples:

V1.0.0 → V2.0.0

Purpose:

A new official release that supersedes the
previous version.

Action:

• Replace the previous official definition.

• Preserve previous versions in Version History.

• Maintain full backward traceability.

══════════════════════════════════════════════════════

MINOR VERSION

Examples:

V2.0.0 → V2.1.0

Purpose:

Introduce significant new capabilities while
retaining the existing architecture.

Action:

• Update the current version.

• Preserve all existing supported features unless
explicitly deprecated.

══════════════════════════════════════════════════════

PATCH VERSION

Examples:

V2.1.0 → V2.1.1

Purpose:

Add small features, improvements, optimizations
or bug fixes.

Action:

• Extend the current version.

• Do not replace the parent version.

• Maintain complete compatibility.

══════════════════════════════════════════════════════

GENERAL POLICY

Every version change shall automatically:

• Update Version Registry

• Update Documentation

• Update Dependency Registry

• Execute AI Review

• Execute Duplicate Detection

• Execute Architecture Validation

• Execute Security Validation

• Execute Self-Healing Verification

• Generate Audit Log

• Create Snapshot

• Create Restore Point

══════════════════════════════════════════════════════

PROHIBITED

• Duplicate Version Numbers

• Skipping Version Sequence

• Untracked Version Changes

• Direct Replacement Without Registry Update

══════════════════════════════════════════════════════

IMPLEMENTATION RESULT

Rule ID:
GVR-005

Name:
Enterprise Version Management Policy

Status:
PERMANENT

Inheritance:
GLOBAL

Mandatory:
YES

══════════════════════════════════════════════════════

END OF GVR-005

══════════════════════════════════════════════════════`;

  const handleCopyPolicy = () => {
    navigator.clipboard.writeText(fullGvr005PolicyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPolicy = () => {
    const element = document.createElement('a');
    const file = new Blob([fullGvr005PolicyText], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = 'M2_GLOBAL_GOVERNING_RULE_GVR-005_VERSION_MANAGEMENT_POLICY.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleExecuteSimulation = async () => {
    setIsSimulating(true);
    setActivePipelineStep(0);

    const logPrefix = `[${new Date().toLocaleTimeString()}]`;
    const startMsg = `${logPrefix} Initiating GVR-005 Compliant ${transitionType} Version Transition for [${selectedAsset}]: ${currentVersion} -> ${calculatedNextVersion}`;
    setSimulationLogs((prev) => [startMsg, ...prev]);

    // Simulate 11 safety gates
    for (let i = 0; i < safetyGates.length; i++) {
      setActivePipelineStep(i);
      await new Promise((r) => setTimeout(r, 110));
    }

    const txId = `TX-VER-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const snapId = `SNP-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const doneMsg = `${logPrefix} SUCCESS: ${selectedAsset} successfully transitioned to ${calculatedNextVersion} (TxID: ${txId}, Snapshot: ${snapId}). 11 Gates Verified.`;

    setSimulationLogs((prev) => [doneMsg, ...prev]);
    setCurrentVersion(calculatedNextVersion);
    setIsSimulating(false);
    setActivePipelineStep(-1);

    if (onTriggerVersionAction) {
      onTriggerVersionAction(transitionType, selectedAsset, calculatedNextVersion);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Official Master Specification Banner */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-emerald-500/50 bg-gradient-to-br from-slate-950 via-emerald-950/30 to-slate-900 p-6 shadow-2xl">
        <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 h-64 w-64 rounded-full bg-blue-500/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          {/* Header Badges */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/30 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-emerald-500 px-3 py-1 font-mono text-xs font-black uppercase tracking-wider text-slate-950 shadow">
                M2-MASTER V2.0.0
              </span>
              <span className="rounded-lg border border-emerald-500/50 bg-emerald-500/20 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
                RULE ID: GVR-005
              </span>
              <span className="rounded-lg border border-blue-500/40 bg-blue-500/20 px-2.5 py-1 font-mono text-xs font-bold text-blue-300 flex items-center gap-1">
                <GitBranch className="h-3.5 w-3.5" /> VERSION MANAGEMENT
              </span>
              <span className="rounded-lg border border-emerald-500/40 bg-emerald-500/20 px-2.5 py-1 font-mono text-xs font-black text-emerald-300">
                STATUS: PERMANENT
              </span>
              <span className="rounded-lg border border-purple-500/40 bg-purple-500/20 px-2.5 py-1 font-mono text-xs font-black text-purple-300">
                INHERITANCE: GLOBAL
              </span>
              <span className="rounded-lg border border-amber-500/40 bg-amber-500/20 px-2.5 py-1 font-mono text-xs font-black text-amber-300">
                MANDATORY: YES
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyPolicy}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-mono font-semibold text-slate-200 hover:border-emerald-500/50 hover:bg-slate-800 transition-all cursor-pointer"
                title="Copy Official Policy Text"
              >
                <Copy className="h-3.5 w-3.5 text-emerald-400" />
                <span>{copied ? 'Copied Policy!' : 'Copy Rule'}</span>
              </button>
              <button
                onClick={handleDownloadPolicy}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-mono font-semibold text-slate-200 hover:border-emerald-500/50 hover:bg-slate-800 transition-all cursor-pointer"
                title="Download Official Plaintext Policy Document"
              >
                <Download className="h-3.5 w-3.5 text-blue-400" />
                <span>Export TXT</span>
              </button>
            </div>
          </div>

          {/* Master Title */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-widest text-emerald-400 uppercase">
              <GitBranch className="h-4 w-4 text-emerald-400" />
              GLOBAL GOVERNING RULE • ENTERPRISE VERSION MANAGEMENT POLICY
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Enterprise Version Management Policy (GVR-005)
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-4xl leading-relaxed">
              Establishes a single enterprise standard for Version Management throughout M2-Master. Formulates deterministic SemVer rules for Major, Minor, and Patch transitions, binds 11 mandatory automated safety gates, and strictly enforces zero duplicate, untracked, or skipped version increments.
            </p>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="rounded-xl border border-emerald-500/20 bg-slate-900/80 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Scope Coverage</div>
              <div className="text-sm font-bold font-mono text-emerald-400 flex items-center gap-1.5 mt-0.5">
                <Layers className="h-3.5 w-3.5 text-emerald-400" />
                ALL ASSETS & CMDS
              </div>
            </div>
            <div className="rounded-xl border border-emerald-500/20 bg-slate-900/80 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase">SemVer Tiers</div>
              <div className="text-sm font-bold font-mono text-blue-300 mt-0.5">
                MAJOR • MINOR • PATCH
              </div>
            </div>
            <div className="rounded-xl border border-emerald-500/20 bg-slate-900/80 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Automated Pipeline</div>
              <div className="text-sm font-bold font-mono text-amber-300 mt-0.5">
                11 SAFETY GATES
              </div>
            </div>
            <div className="rounded-xl border border-emerald-500/20 bg-slate-900/80 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Prohibitions</div>
              <div className="text-sm font-bold font-mono text-red-400 mt-0.5">
                4 STRICT BANS
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Purpose Callout */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg space-y-2">
        <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
          <Fingerprint className="h-4 w-4 text-emerald-400" />
          <span>PURPOSE & UNIVERSAL SCOPE OF GVR-005</span>
        </div>
        <p className="text-sm font-medium text-slate-200 leading-relaxed font-sans">
          "Establish a single enterprise standard for Version Management throughout M2-Master. This rule applies to all Permanent Foundations, Modules, Sub-Modules, Components, Applications, Packages, Themes, Plugins, Commands and Future Platform Assets."
        </p>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'overview'
              ? 'bg-emerald-600 text-slate-950 shadow-lg font-black'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          Policy Overview
        </button>
        <button
          onClick={() => setActiveTab('semver-rules')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'semver-rules'
              ? 'bg-blue-600 text-white shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          SemVer Rules (Major/Minor/Patch)
        </button>
        <button
          onClick={() => setActiveTab('automated-pipeline')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'automated-pipeline'
              ? 'bg-amber-600 text-slate-950 font-black shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          11 Automatic Safety Gates
        </button>
        <button
          onClick={() => setActiveTab('prohibitions')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'prohibitions'
              ? 'bg-red-600 text-white shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          4 Strict Prohibitions
        </button>
        <button
          onClick={() => setActiveTab('interactive-simulator')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'interactive-simulator'
              ? 'bg-emerald-500 text-slate-950 font-black shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Play className="h-3 w-3" />
          Interactive Version Transition Engine
        </button>
      </div>

      {/* TAB 1 & 2: VERSION MANAGEMENT RULES (MAJOR / MINOR / PATCH) */}
      {(activeTab === 'overview' || activeTab === 'semver-rules') && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-blue-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <GitBranch className="h-5 w-5 text-blue-400" />
                  <span>VERSION MANAGEMENT RULES & SEMANTIC PROGRESSION</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Universal standards governing version classifications, official replacement actions, and compatibility contracts.
                </p>
              </div>

              <span className="rounded-lg bg-blue-950 border border-blue-800/60 px-2.5 py-1 font-mono text-xs font-bold text-blue-300">
                STRICT SEMVER ARCHITECTURE
              </span>
            </div>

            {/* 3 SemVer Rule Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Card 1: MAJOR VERSION */}
              <div className="rounded-xl border border-purple-500/40 bg-slate-950/90 p-4 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-purple-300 uppercase px-2 py-0.5 rounded bg-purple-950/60 border border-purple-800/40">
                      MAJOR VERSION
                    </span>
                    <span className="text-xs font-mono text-slate-400 font-bold">V1.0.0 → V2.0.0</span>
                  </div>

                  <h4 className="text-sm font-bold text-white">Full Official Release</h4>

                  <div className="space-y-1 text-xs text-slate-300 font-sans">
                    <p className="font-semibold text-slate-400 uppercase text-[10px] font-mono">Purpose:</p>
                    <p>A new official release that supersedes the previous version.</p>
                  </div>
                </div>

                <div className="border-t border-slate-800/80 pt-2.5 space-y-1.5">
                  <div className="text-[10px] font-mono font-bold text-purple-300 uppercase">Mandatory Action:</div>
                  <ul className="space-y-1 text-xs text-slate-300 font-mono">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                      <span>Replace previous official definition</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                      <span>Preserve previous versions in history</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                      <span>Maintain full backward traceability</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Card 2: MINOR VERSION */}
              <div className="rounded-xl border border-blue-500/40 bg-slate-950/90 p-4 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-blue-300 uppercase px-2 py-0.5 rounded bg-blue-950/60 border border-blue-800/40">
                      MINOR VERSION
                    </span>
                    <span className="text-xs font-mono text-slate-400 font-bold">V2.0.0 → V2.1.0</span>
                  </div>

                  <h4 className="text-sm font-bold text-white">Capability Expansion</h4>

                  <div className="space-y-1 text-xs text-slate-300 font-sans">
                    <p className="font-semibold text-slate-400 uppercase text-[10px] font-mono">Purpose:</p>
                    <p>Introduce significant new capabilities while retaining the existing architecture.</p>
                  </div>
                </div>

                <div className="border-t border-slate-800/80 pt-2.5 space-y-1.5">
                  <div className="text-[10px] font-mono font-bold text-blue-300 uppercase">Mandatory Action:</div>
                  <ul className="space-y-1 text-xs text-slate-300 font-mono">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                      <span>Update the current version</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                      <span>Preserve all existing supported features</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                      <span>Retain architecture unless deprecated</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Card 3: PATCH VERSION */}
              <div className="rounded-xl border border-emerald-500/40 bg-slate-950/90 p-4 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-emerald-300 uppercase px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-800/40">
                      PATCH VERSION
                    </span>
                    <span className="text-xs font-mono text-slate-400 font-bold">V2.1.0 → V2.1.1</span>
                  </div>

                  <h4 className="text-sm font-bold text-white">Fixes & Optimization</h4>

                  <div className="space-y-1 text-xs text-slate-300 font-sans">
                    <p className="font-semibold text-slate-400 uppercase text-[10px] font-mono">Purpose:</p>
                    <p>Add small features, improvements, optimizations or bug fixes.</p>
                  </div>
                </div>

                <div className="border-t border-slate-800/80 pt-2.5 space-y-1.5">
                  <div className="text-[10px] font-mono font-bold text-emerald-300 uppercase">Mandatory Action:</div>
                  <ul className="space-y-1 text-xs text-slate-300 font-mono">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>Extend the current version</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>Do not replace the parent version</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>Maintain complete compatibility</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: 11 AUTOMATIC SAFETY GATES */}
      {(activeTab === 'overview' || activeTab === 'automated-pipeline') && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-amber-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Sliders className="h-5 w-5 text-amber-400" />
                  <span>GENERAL POLICY: 11 MANDATORY AUTOMATIC SAFETY GATES</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Every version change throughout M2-Master shall automatically execute all 11 validation gates before committing.
                </p>
              </div>

              <span className="rounded-lg bg-amber-950 border border-amber-800/60 px-2.5 py-1 font-mono text-xs font-bold text-amber-300">
                11 / 11 GATES ENFORCED
              </span>
            </div>

            {/* 11 Safety Gates Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {safetyGates.map((gate, idx) => {
                const IconComponent = gate.icon;
                const isStepActive = activePipelineStep === idx;
                return (
                  <div
                    key={gate.id}
                    className={`rounded-xl border p-3.5 space-y-2 transition-all ${
                      isStepActive
                        ? 'bg-amber-950/90 border-amber-400 text-amber-100 shadow-lg scale-102 animate-pulse'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-amber-400 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">
                        {gate.id}
                      </span>
                      <IconComponent className="h-4 w-4 text-amber-400 shrink-0" />
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-slate-100 leading-snug">{gate.name}</h4>
                      <p className="text-[11px] text-slate-400 font-sans mt-1 leading-relaxed">
                        {gate.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 text-xs font-mono text-emerald-300 flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>FAILSAFE INVARIANT: If any gate produces a validation warning or integrity error, the version increment transaction is safely aborted and pre-snapshot state is preserved.</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: 4 STRICT PROHIBITIONS */}
      {(activeTab === 'overview' || activeTab === 'prohibitions') && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-red-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Ban className="h-5 w-5 text-red-400" />
                  <span>STRICT PROHIBITIONS UNDER GVR-005</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Critical anti-drift and anti-corruption rules enforceable by micro-kernel integrity checkers.
                </p>
              </div>

              <span className="rounded-lg bg-red-950 border border-red-800/60 px-2.5 py-1 font-mono text-xs font-bold text-red-300 flex items-center gap-1">
                <AlertOctagon className="h-3.5 w-3.5 text-red-400" />
                ZERO TOLERANCE
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {prohibitions.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-red-900/50 bg-slate-950/90 p-4 space-y-2 hover:border-red-500/50 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-red-400 flex items-center gap-1.5">
                      <XCircle className="h-4 w-4 text-red-500" />
                      <span>{p.title}</span>
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800/40">
                      {p.id}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 font-sans leading-relaxed">
                    <strong className="text-slate-200">Rule:</strong> {p.rule}
                  </p>

                  <div className="pt-2 border-t border-slate-900 text-[11px] font-mono text-slate-400">
                    <strong className="text-red-400/90">Platform Enforcement:</strong> {p.enforcement}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: INTERACTIVE VERSION TRANSITION ENGINE & SIMULATOR */}
      {(activeTab === 'overview' || activeTab === 'interactive-simulator') && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-emerald-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Play className="h-5 w-5 text-emerald-400" />
                  <span>INTERACTIVE VERSION TRANSITION ENGINE & GVR-005 SIMULATOR</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Test and verify compliant Major, Minor, and Patch transitions across registered assets with live gate telemetry.
                </p>
              </div>

              <span className="rounded-lg bg-emerald-950 border border-emerald-800/60 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
                ACTIVE VALIDATION DISPATCHER
              </span>
            </div>

            {/* Controller Controls */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
              {/* Asset Select */}
              <div className="space-y-1.5">
                <label className="block text-xs font-mono text-slate-400">Select Target Asset:</label>
                <select
                  value={selectedAsset}
                  onChange={(e) => setSelectedAsset(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-mono text-slate-200 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="CMD-001">CMD-001 (Micro-Kernel Boot Orchestrator)</option>
                  <option value="CMD-004">CMD-004 (Core Service Mesh Manager)</option>
                  <option value="CMD-011">CMD-011 (Enterprise AI Platform)</option>
                  <option value="PBF-001">PBF-001 (Enterprise Launcher Desktop Shell)</option>
                  <option value="MOD-001">MOD-001 (Dynamic Navigation Engine)</option>
                  <option value="GVR-001">GVR-001 (Visibility & Access Policy Engine)</option>
                  <option value="APP-001">APP-001 (Enterprise Telemetry Suite)</option>
                </select>
              </div>

              {/* Current Version & Transition Type */}
              <div className="space-y-1.5">
                <label className="block text-xs font-mono text-slate-400">Transition Type:</label>
                <div className="grid grid-cols-3 gap-1">
                  <button
                    onClick={() => setTransitionType('MAJOR')}
                    className={`py-2 rounded text-xs font-mono font-bold transition-all cursor-pointer ${
                      transitionType === 'MAJOR'
                        ? 'bg-purple-600 text-white shadow'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    MAJOR
                  </button>
                  <button
                    onClick={() => setTransitionType('MINOR')}
                    className={`py-2 rounded text-xs font-mono font-bold transition-all cursor-pointer ${
                      transitionType === 'MINOR'
                        ? 'bg-blue-600 text-white shadow'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    MINOR
                  </button>
                  <button
                    onClick={() => setTransitionType('PATCH')}
                    className={`py-2 rounded text-xs font-mono font-bold transition-all cursor-pointer ${
                      transitionType === 'PATCH'
                        ? 'bg-emerald-600 text-slate-950 font-black shadow'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    PATCH
                  </button>
                </div>
              </div>

              {/* Calculated Next Version & Action */}
              <div className="space-y-1.5 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Calculation:</span>
                  <span className="text-slate-300 font-bold">
                    {currentVersion} <span className="text-emerald-400">→</span> {calculatedNextVersion}
                  </span>
                </div>

                <button
                  onClick={handleExecuteSimulation}
                  disabled={isSimulating}
                  className={`w-full py-2.5 rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    isSimulating
                      ? 'bg-amber-600/50 text-amber-200 cursor-not-allowed'
                      : 'bg-emerald-500 text-slate-950 font-black hover:bg-emerald-400 shadow-lg'
                  }`}
                >
                  <Play className={`h-3.5 w-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
                  <span>{isSimulating ? 'Executing 11 Safety Gates...' : 'Execute GVR-005 Transition'}</span>
                </button>
              </div>
            </div>

            {/* Live Telemetry Log Output */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                  <span>GVR-005 Enterprise Version Audit Ledger (Live Telemetry):</span>
                </span>
                <span className="text-[10px] text-slate-500">Append-Only Immutable Stream</span>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs max-h-48 overflow-y-auto space-y-1">
                {simulationLogs.map((log, index) => (
                  <div
                    key={index}
                    className={`leading-relaxed ${
                      log.includes('SUCCESS')
                        ? 'text-emerald-400 font-bold'
                        : log.includes('Initiating')
                        ? 'text-cyan-300'
                        : log.includes('SAFETY')
                        ? 'text-amber-300'
                        : 'text-slate-400'
                    }`}
                  >
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
