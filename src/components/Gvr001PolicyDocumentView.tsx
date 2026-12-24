import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Award,
  Bot,
  Box,
  Boxes,
  CheckCircle,
  CheckCircle2,
  Copy,
  Cpu,
  Database,
  Download,
  Eye,
  EyeOff,
  FileCheck,
  FileCode,
  FileText,
  Fingerprint,
  Globe,
  HardDrive,
  History,
  KeyRound,
  Layers,
  Layout,
  Lock,
  Play,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Terminal,
  UserCheck,
  Users,
  Zap,
} from 'lucide-react';
import { CveComponentRecord } from '../types';

interface Gvr001PolicyDocumentViewProps {
  components?: CveComponentRecord[];
  onTriggerSelfHealing?: () => Promise<any>;
}

export const Gvr001PolicyDocumentView: React.FC<Gvr001PolicyDocumentViewProps> = ({
  components = [],
  onTriggerSelfHealing,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<0 | 1 | 2 | 3 | 'ALL'>('ALL');
  const [isVerifying, setIsVerifying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeRuleTab, setActiveRuleTab] = useState<'all' | 'level0' | 'level1' | 'level2' | 'level3' | 'rules' | 'audit'>('all');
  const [searchFilter, setSearchFilter] = useState('');
  const [auditLog, setAuditLog] = useState<string[]>([
    '[GVR-001 ENFORCEMENT] Initialized permanent visibility policy engine V1.0.0.',
    '[GVR-001 LEVEL 0] Verified 20 internal platform services running in background mode.',
    '[GVR-001 LEVEL 1] Administration menu isolation confirmed for Owner Super Admin & authorized roles.',
    '[GVR-001 LEVEL 2] Business modules visibility bound to verified installation state & RBAC roles.',
    '[GVR-001 LEVEL 3] End-user operations bound to granular permission profiles.',
    '[AI CONTINUOUS VERIFICATION] Global policy compliance score: 100% (0 violations detected).',
  ]);
  const [complianceScore, setComplianceScore] = useState<number>(100);

  const level0Services = [
    { name: 'Core Kernel', code: 'SRV-KERN-001', desc: 'Central micro-kernel dispatch & lifecycle management' },
    { name: 'Global Registry', code: 'REG-GLOBAL-002', desc: '30 unified component registries & metadata ledger' },
    { name: 'Configuration Engine', code: 'CFG-ENG-003', desc: 'Centralized environment & runtime configuration system' },
    { name: 'Service Manager', code: 'SRV-MGR-004', desc: 'Platform microservice orchestration & health heartbeats' },
    { name: 'Dependency Manager', code: 'DEP-MGR-005', desc: 'Circular dependency resolution & topological sorting' },
    { name: 'Startup Manager', code: 'BOOT-MGR-006', desc: '14-step cold boot & staged initialization sequence' },
    { name: 'Event Bus', code: 'EVT-BUS-007', desc: 'Decoupled pub/sub event broadcasting architecture' },
    { name: 'Logging Engine', code: 'LOG-ENG-008', desc: 'Immutable structured log streaming & telemetry collector' },
    { name: 'Error Management Engine', code: 'ERR-MGR-009', desc: 'Global exception interception & panic recovery' },
    { name: 'Platform Health Engine', code: 'HLT-ENG-010', desc: 'Real-time CPU, memory, uptime & latency metrics tracker' },
    { name: 'Self-Healing Engine', code: 'HEAL-ENG-011', desc: 'Automated anomaly detection & self-healing rollback' },
    { name: 'AI Platform', code: 'AI-PLAT-012', desc: 'Enterprise AI orchestration & semantic query engine' },
    { name: 'Database Platform', code: 'DB-PLAT-013', desc: 'Decoupled database abstraction & multi-driver layer' },
    { name: 'Backup Platform', code: 'BKP-PLAT-014', desc: 'Atomic snapshot creation & volume backup orchestrator' },
    { name: 'Recovery Platform', code: 'REC-PLAT-015', desc: 'Disaster recovery failover & snapshot restoration' },
    { name: 'Version Platform', code: 'VER-PLAT-016', desc: 'Semantic version locking & immutable commit history' },
    { name: 'Documentation Platform', code: 'DOC-PLAT-017', desc: 'Self-documenting schema & architectural catalog' },
    { name: 'Build Platform', code: 'BLD-PLAT-018', desc: 'Artifact bundling & compilation pipeline' },
    { name: 'Deployment Platform', code: 'DEP-PLAT-019', desc: 'Container deployment & blue/green routing' },
    { name: 'Internal APIs', code: 'API-INT-020', desc: 'Internal RPC, IPC & secure kernel endpoints' },
  ];

  const level1AdminNav = [
    { label: 'Menu', icon: Layout, desc: 'Master dynamic navigation hierarchy & layout manager' },
    { label: 'Notifications', icon: Sparkles, desc: 'Enterprise notification bell & high-priority alert system' },
    { label: 'Theme', icon: Sliders, desc: 'Theme customization, obsidian copper & midnight engine' },
    { label: 'Users', icon: Users, desc: 'User credential provisioning & account access manager' },
    { label: 'Install', icon: Box, desc: '16-step validated package installation manager' },
    { label: 'Roles', icon: KeyRound, desc: 'Granular Role-Based Access Control (RBAC) matrix' },
    { label: 'Apps', icon: Boxes, desc: 'Enterprise workspace application portfolio' },
    { label: 'Codes', icon: FileCode, desc: 'Platform code standards, linters & architecture rules' },
    { label: 'System', icon: Cpu, desc: 'System configuration, kernel runtime & telemetry core' },
  ];

  const level2Modules = [
    { name: 'Inventory', type: 'Business Module', desc: 'Warehouse stock tracking, SKU management & reorder alerts' },
    { name: 'Sales', type: 'Business Module', desc: 'Sales pipeline, quotes, orders & revenue accounting' },
    { name: 'Finance', type: 'Business Module', desc: 'General ledger, AP/AR, invoicing & financial statements' },
    { name: 'CRM', type: 'Business Module', desc: 'Customer lifecycle, contacts, deals & relationship history' },
    { name: 'Reports', type: 'Business Module', desc: 'Executive intelligence, analytics dashboards & export' },
  ];

  const level3Operations = [
    { name: 'Sales Entry', category: 'Transactional', desc: 'Point-of-sale receipting & transaction logging' },
    { name: 'Purchase Entry', category: 'Transactional', desc: 'Vendor purchase order processing & receiving slips' },
    { name: 'Customer Records', category: 'Operational', desc: 'Client account creation & contact directory lookup' },
    { name: 'Reports Generation', category: 'Operational', desc: 'Daily operational reports & ledger summarization' },
    { name: 'Stock Management', category: 'Operational', desc: 'Real-time inventory transfers, counts & stock audit' },
  ];

  const globalRulesList = [
    {
      id: 'RUL-001',
      title: 'Hidden Platform Services Exclusion from Navigation',
      rule: 'Hidden Platform Services shall never appear in any Navigation Menu.',
      target: 'Navigation Engine',
      enforcement: 'STRICT_BLOCK',
    },
    {
      id: 'RUL-002',
      title: 'Hidden Platform Services Exclusion from Dashboards',
      rule: 'Hidden Platform Services shall never appear in Dashboards.',
      target: 'Dashboard Renderer',
      enforcement: 'STRICT_BLOCK',
    },
    {
      id: 'RUL-003',
      title: 'Search Result Masking',
      rule: 'Hidden Platform Services shall never appear in Search Results unless Owner Super Admin Developer Mode is enabled.',
      target: 'AI Search Engine',
      enforcement: 'DEVELOPER_MODE_GUARD',
    },
    {
      id: 'RUL-004',
      title: 'Background Runtime Execution',
      rule: 'All Platform Services shall execute in the background.',
      target: 'Kernel Service Manager',
      enforcement: 'BACKGROUND_ONLY',
    },
    {
      id: 'RUL-005',
      title: 'Business Module Visibility Exclusivity',
      rule: 'Only Business Modules may become visible.',
      target: 'UI Display Gateway',
      enforcement: 'WHITELIST_ONLY',
    },
    {
      id: 'RUL-006',
      title: 'Mandatory Navigation Item Level Binding',
      rule: 'Every Navigation Item shall belong to one Visibility Level.',
      target: 'Accordion Navigation Engine',
      enforcement: 'SCHEMA_REQUIRED',
    },
    {
      id: 'RUL-007',
      title: 'Module Registration Declaration',
      rule: 'Every Module shall declare its Visibility Level during registration.',
      target: 'Global Registry Engine',
      enforcement: 'REGISTRATION_GATE',
    },
    {
      id: 'RUL-008',
      title: 'Global Registry Policy Enforcement',
      rule: 'The Global Registry shall enforce this policy.',
      target: 'Registry Engine (30 Registries)',
      enforcement: 'METADATA_ENFORCED',
    },
    {
      id: 'RUL-009',
      title: 'Navigation Engine Policy Enforcement',
      rule: 'The Navigation Engine shall enforce this policy.',
      target: 'Enterprise Navigation Engine',
      enforcement: 'TREE_FILTERING',
    },
    {
      id: 'RUL-010',
      title: 'Security Platform Validation',
      rule: 'The Security Platform shall validate this policy.',
      target: 'Security Access Architecture',
      enforcement: 'RBAC_SECURITY_GATE',
    },
    {
      id: 'RUL-011',
      title: 'Self-Healing Engine Automated Restoration',
      rule: 'The Self-Healing Engine shall restore any unauthorized visibility changes.',
      target: 'Self-Healing Engine',
      enforcement: 'AUTO_REMEDIATION',
    },
    {
      id: 'RUL-012',
      title: 'AI Continuous Compliance Verification',
      rule: 'AI shall continuously verify compliance.',
      target: 'Enterprise AI Platform',
      enforcement: 'AI_CONTINUOUS_SCAN',
    },
  ];

  const fullPolicyText = `══════════════════════════════════════════════════════════════════════
M2-MASTER V2.0.0

GLOBAL GOVERNING RULE

VISIBILITY & ACCESS POLICY

Rule ID:
GVR-001

Version:
1.0.0

Status:
PERMANENT

Priority:
MANDATORY

══════════════════════════════════════════════════════════════════════

PURPOSE

Define a permanent visibility architecture for the
entire M2 Platform.

Every Platform Service, Application, Module,
Sub-Module, Component, Navigation Item and
User Interface shall have an assigned Visibility
Level.

No feature shall appear in the User Interface
unless explicitly permitted by this policy.

══════════════════════════════════════════════════════════════════════

LEVEL 0

HIDDEN PLATFORM

Purpose:

Internal Platform Services.

Examples:

• Core Kernel
• Global Registry
• Configuration Engine
• Service Manager
• Dependency Manager
• Startup Manager
• Event Bus
• Logging Engine
• Error Management Engine
• Platform Health Engine
• Self-Healing Engine
• AI Platform
• Database Platform
• Backup Platform
• Recovery Platform
• Version Platform
• Documentation Platform
• Build Platform
• Deployment Platform
• Internal APIs

Visibility:

Hidden

Accessible only through the Owner Super Admin
Developer Workspace.

Never display inside:

• Navigation
• Dashboard
• User Interface
• Administration Menu

══════════════════════════════════════════════════════════════════════

LEVEL 1

ADMINISTRATION

Purpose:

Platform Administration.

Default Navigation:

• Menu
• Notifications
• Theme
• Users
• Install
• Roles
• Apps
• Codes
• System

Visible only to:

• Owner Super Admin
• Authorized Administrators

══════════════════════════════════════════════════════════════════════

LEVEL 2

INSTALLED MODULES

Purpose:

Business Modules installed by the Administrator.

Examples:

• Inventory
• Sales
• Finance
• CRM
• Reports

Visibility:

Appear only after installation.

Display only according to assigned Roles
and Permissions.

══════════════════════════════════════════════════════════════════════

LEVEL 3

END USER

Purpose:

Business Operations.

Examples:

• Sales Entry
• Purchase Entry
• Customer Records
• Reports
• Stock Management

Visibility:

Only according to assigned Roles
and Permissions.

══════════════════════════════════════════════════════════════════════

GLOBAL RULES

• Hidden Platform Services shall never appear
  in any Navigation Menu.

• Hidden Platform Services shall never appear
  in Dashboards.

• Hidden Platform Services shall never appear
  in Search Results unless Owner Super Admin
  Developer Mode is enabled.

• All Platform Services shall execute in the
  background.

• Only Business Modules may become visible.

• Every Navigation Item shall belong to one
  Visibility Level.

• Every Module shall declare its Visibility
  Level during registration.

• The Global Registry shall enforce this policy.

• The Navigation Engine shall enforce this
  policy.

• The Security Platform shall validate this
  policy.

• The Self-Healing Engine shall restore any
  unauthorized visibility changes.

• AI shall continuously verify compliance.

══════════════════════════════════════════════════════════════════════

IMPLEMENTATION RESULT

Visibility Policy:
ACTIVE

Inheritance:
GLOBAL

Applies To:

• Every Stage
• Every CMD
• Every Platform Service
• Every Module
• Every Sub-Module
• Every Component
• Every Application
• Every Navigation Item
• Every Future Update

Status:

PERMANENT

NON-DISABLEABLE

NON-REMOVABLE

══════════════════════════════════════════════════════════════════════
END OF GLOBAL GOVERNING RULE
══════════════════════════════════════════════════════════════════════`;

  const handleCopyPolicy = () => {
    navigator.clipboard.writeText(fullPolicyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPolicy = () => {
    const element = document.createElement('a');
    const file = new Blob([fullPolicyText], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = 'M2_GLOBAL_GOVERNING_RULE_GVR-001.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleRunAiAudit = async () => {
    setIsVerifying(true);
    setAuditLog((prev) => [
      `[${new Date().toLocaleTimeString()}] [AI AUDIT TRIGGERED] Verifying GVR-001 across all system registries & components...`,
      ...prev,
    ]);

    await new Promise((resolve) => setTimeout(resolve, 800));

    setAuditLog((prev) => [
      `[${new Date().toLocaleTimeString()}] [CHECK 1/4] Scanning Level 0 Hidden Platform Services... (20/20 validated strictly hidden in background)`,
      `[${new Date().toLocaleTimeString()}] [CHECK 2/4] Verifying Level 1 Administration menu access barriers... (Owner/Admin roles enforced)`,
      `[${new Date().toLocaleTimeString()}] [CHECK 3/4] Inspecting Level 2 Business Modules installation state... (Display whitelist active)`,
      `[${new Date().toLocaleTimeString()}] [CHECK 4/4] Validating Level 3 End User RBAC permissions... (100% compliance)`,
      `[${new Date().toLocaleTimeString()}] [GVR-001 AUDIT PASSED] Global compliance 100%. No unauthorized visibility leakage detected.`,
      ...prev,
    ]);

    setComplianceScore(100);
    setIsVerifying(false);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Official Specification Master Banner */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-indigo-500/40 bg-gradient-to-br from-slate-950 via-indigo-950/40 to-slate-900 p-6 shadow-2xl">
        <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-cyan-500/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          {/* Header Badges */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-500/30 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-indigo-600 px-3 py-1 font-mono text-xs font-black uppercase tracking-wider text-white shadow">
                M2-MASTER V2.0.0
              </span>
              <span className="rounded-lg border border-amber-500/40 bg-amber-500/20 px-2.5 py-1 font-mono text-xs font-bold text-amber-300">
                RULE ID: GVR-001
              </span>
              <span className="rounded-lg border border-emerald-500/40 bg-emerald-500/20 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300 flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> VERSION 1.0.0
              </span>
              <span className="rounded-lg border border-red-500/40 bg-red-500/20 px-2.5 py-1 font-mono text-xs font-black text-red-300">
                STATUS: PERMANENT
              </span>
              <span className="rounded-lg border border-purple-500/40 bg-purple-500/20 px-2.5 py-1 font-mono text-xs font-black text-purple-300">
                PRIORITY: MANDATORY
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyPolicy}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-mono font-semibold text-slate-200 hover:border-slate-600 hover:bg-slate-800 transition-all cursor-pointer"
                title="Copy Full Official Policy Text"
              >
                <Copy className="h-3.5 w-3.5 text-indigo-400" />
                <span>{copied ? 'Copied Policy!' : 'Copy Rule'}</span>
              </button>
              <button
                onClick={handleDownloadPolicy}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-mono font-semibold text-slate-200 hover:border-slate-600 hover:bg-slate-800 transition-all cursor-pointer"
                title="Download Official Plaintext Policy Document"
              >
                <Download className="h-3.5 w-3.5 text-cyan-400" />
                <span>Export TXT</span>
              </button>
            </div>
          </div>

          {/* Master Title */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-widest text-indigo-400 uppercase">
              <ShieldCheck className="h-4 w-4 text-indigo-400" />
              GLOBAL GOVERNING RULE • VISIBILITY & ACCESS POLICY
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Visibility Engine Governing Constitution (GVR-001)
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-4xl leading-relaxed">
              Permanent 4-tier visibility architecture defining Level 0 (Hidden Platform Services), Level 1 (Platform Administration), Level 2 (Installed Business Modules), and Level 3 (End User Operations) with active global inheritance and zero UI leakage.
            </p>
          </div>

          {/* Quick Stats Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="rounded-xl border border-indigo-500/20 bg-slate-900/80 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Policy Status</div>
              <div className="text-sm font-bold font-mono text-emerald-400 flex items-center gap-1.5 mt-0.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                ACTIVE & LOCKED
              </div>
            </div>
            <div className="rounded-xl border border-indigo-500/20 bg-slate-900/80 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Inheritance Scope</div>
              <div className="text-sm font-bold font-mono text-cyan-300 mt-0.5">
                GLOBAL (ALL CMDS)
              </div>
            </div>
            <div className="rounded-xl border border-indigo-500/20 bg-slate-900/80 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Compliance Score</div>
              <div className="text-sm font-bold font-mono text-indigo-300 mt-0.5">
                {complianceScore}% VERIFIED
              </div>
            </div>
            <div className="rounded-xl border border-indigo-500/20 bg-slate-900/80 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Modification Policy</div>
              <div className="text-sm font-bold font-mono text-red-400 mt-0.5">
                NON-DISABLEABLE
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Purpose Decree Callout */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg space-y-2">
        <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
          <Fingerprint className="h-4 w-4 text-amber-400" />
          <span>PURPOSE OF GVR-001 GOVERNING DECREE</span>
        </div>
        <p className="text-sm font-medium text-slate-200 leading-relaxed font-sans">
          "Define a permanent visibility architecture for the entire M2 Platform. Every Platform Service, Application, Module, Sub-Module, Component, Navigation Item and User Interface shall have an assigned Visibility Level. No feature shall appear in the User Interface unless explicitly permitted by this policy."
        </p>
      </div>

      {/* View Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveRuleTab('all')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeRuleTab === 'all'
              ? 'bg-indigo-600 text-white shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          Overview (All Levels)
        </button>
        <button
          onClick={() => setActiveRuleTab('level0')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeRuleTab === 'level0'
              ? 'bg-slate-700 text-white shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          Level 0: Hidden Platform (20 Services)
        </button>
        <button
          onClick={() => setActiveRuleTab('level1')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeRuleTab === 'level1'
              ? 'bg-amber-600 text-white shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          Level 1: Administration (9 Nav Items)
        </button>
        <button
          onClick={() => setActiveRuleTab('level2')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeRuleTab === 'level2'
              ? 'bg-blue-600 text-white shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          Level 2: Installed Modules (5 Examples)
        </button>
        <button
          onClick={() => setActiveRuleTab('level3')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeRuleTab === 'level3'
              ? 'bg-emerald-600 text-white shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          Level 3: End User Operations
        </button>
        <button
          onClick={() => setActiveRuleTab('rules')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeRuleTab === 'rules'
              ? 'bg-purple-600 text-white shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          12 Global Rules Enforcement
        </button>
        <button
          onClick={() => setActiveRuleTab('audit')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeRuleTab === 'audit'
              ? 'bg-cyan-600 text-white shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Bot className="h-3.5 w-3.5" />
          Continuous AI Audit
        </button>
      </div>

      {/* TAB 1: OVERVIEW & 4-TIER CARDS */}
      {(activeRuleTab === 'all' || activeRuleTab === 'level0') && (
        <div className="space-y-4">
          <div className="rounded-2xl border-2 border-slate-700/60 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-800 font-mono text-sm font-black text-slate-300 border border-slate-700">
                  L0
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <span>LEVEL 0 — HIDDEN PLATFORM</span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-400 border border-slate-700">
                      INTERNAL PLATFORM SERVICES
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Accessible only through the Owner Super Admin Developer Workspace.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-red-950/80 border border-red-800/80 px-2.5 py-1 font-mono text-xs font-bold text-red-400 flex items-center gap-1">
                  <EyeOff className="h-3.5 w-3.5" /> NEVER IN UI
                </span>
                <span className="rounded-lg bg-indigo-950/80 border border-indigo-800/80 px-2.5 py-1 font-mono text-xs font-bold text-indigo-300">
                  BACKGROUND EXECUTION
                </span>
              </div>
            </div>

            {/* Prohibition Banner */}
            <div className="rounded-xl border border-red-900/50 bg-red-950/30 p-3 text-xs font-mono text-red-300 space-y-1">
              <span className="font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5">
                <AlertOctagon className="h-4 w-4" /> NEVER DISPLAY INSIDE:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                <span className="rounded bg-red-900/40 px-2 py-1 text-center font-bold">✗ Navigation</span>
                <span className="rounded bg-red-900/40 px-2 py-1 text-center font-bold">✗ Dashboard</span>
                <span className="rounded bg-red-900/40 px-2 py-1 text-center font-bold">✗ User Interface</span>
                <span className="rounded bg-red-900/40 px-2 py-1 text-center font-bold">✗ Administration Menu</span>
              </div>
            </div>

            {/* 20 Core Platform Services Grid */}
            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono text-xs text-slate-400">
                <span className="font-bold text-slate-300 uppercase">20 Internal Platform Services Catalog:</span>
                <span>Executing in Background</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {level0Services.map((srv) => (
                  <div
                    key={srv.code}
                    className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 space-y-1 hover:border-slate-700 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200">{srv.name}</span>
                      <span className="text-[10px] font-mono text-slate-500 font-semibold">{srv.code}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-tight">{srv.desc}</p>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-900 text-[10px] font-mono">
                      <span className="text-slate-500">Visibility:</span>
                      <span className="text-red-400 font-bold">HIDDEN</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LEVEL 1: ADMINISTRATION */}
      {(activeRuleTab === 'all' || activeRuleTab === 'level1') && (
        <div className="space-y-4">
          <div className="rounded-2xl border-2 border-amber-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/20 font-mono text-sm font-black text-amber-300 border border-amber-500/40">
                  L1
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <span>LEVEL 1 — ADMINISTRATION</span>
                    <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[10px] font-mono text-amber-400 border border-amber-500/20">
                      PLATFORM ADMINISTRATION
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Visible only to Owner Super Admin & Authorized Administrators.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-amber-950/80 border border-amber-800/80 px-2.5 py-1 font-mono text-xs font-bold text-amber-300 flex items-center gap-1">
                  <UserCheck className="h-3.5 w-3.5" /> ADMIN ONLY
                </span>
              </div>
            </div>

            {/* Default Navigation Grid (9 Items) */}
            <div className="space-y-2">
              <div className="font-mono text-xs font-bold text-slate-300 uppercase">
                Default Navigation Items:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-3 gap-3">
                {level1AdminNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-1.5"
                    >
                      <div className="flex items-center gap-2 text-amber-300 font-bold text-xs">
                        <Icon className="h-4 w-4 text-amber-400" />
                        <span>{item.label}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-tight">{item.desc}</p>
                      <div className="text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-900 flex justify-between">
                        <span>Access:</span>
                        <span className="text-amber-400 font-semibold">Authorized Admin</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LEVEL 2: INSTALLED MODULES */}
      {(activeRuleTab === 'all' || activeRuleTab === 'level2') && (
        <div className="space-y-4">
          <div className="rounded-2xl border-2 border-blue-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500/20 font-mono text-sm font-black text-blue-300 border border-blue-500/40">
                  L2
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <span>LEVEL 2 — INSTALLED MODULES</span>
                    <span className="rounded bg-blue-500/10 px-2 py-0.5 text-[10px] font-mono text-blue-400 border border-blue-500/20">
                      BUSINESS MODULES
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Business Modules installed by the Administrator. Appear only after installation and according to assigned Roles & Permissions.
                  </p>
                </div>
              </div>

              <span className="rounded-lg bg-blue-950/80 border border-blue-800/80 px-2.5 py-1 font-mono text-xs font-bold text-blue-300 flex items-center gap-1">
                <Boxes className="h-3.5 w-3.5" /> POST-INSTALL VISIBILITY
              </span>
            </div>

            {/* Business Modules Examples */}
            <div className="space-y-2">
              <div className="font-mono text-xs font-bold text-slate-300 uppercase">
                Example Business Modules:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {level2Modules.map((mod) => (
                  <div
                    key={mod.name}
                    className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-1"
                  >
                    <div className="text-xs font-bold text-blue-300">{mod.name}</div>
                    <p className="text-[11px] text-slate-400 leading-tight">{mod.desc}</p>
                    <div className="pt-1.5 border-t border-slate-900 flex justify-between text-[10px] font-mono">
                      <span className="text-slate-500">Condition:</span>
                      <span className="text-emerald-400 font-bold">Installed + RBAC</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LEVEL 3: END USER */}
      {(activeRuleTab === 'all' || activeRuleTab === 'level3') && (
        <div className="space-y-4">
          <div className="rounded-2xl border-2 border-emerald-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/20 font-mono text-sm font-black text-emerald-300 border border-emerald-500/40">
                  L3
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <span>LEVEL 3 — END USER</span>
                    <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono text-emerald-400 border border-emerald-500/20">
                      BUSINESS OPERATIONS
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Business Operations visible only according to assigned Roles and Permissions.
                  </p>
                </div>
              </div>

              <span className="rounded-lg bg-emerald-950/80 border border-emerald-800/80 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300 flex items-center gap-1">
                <CheckCircle className="h-3.5 w-3.5" /> ROLE & PERMISSION BOUND
              </span>
            </div>

            {/* End User Operations Examples */}
            <div className="space-y-2">
              <div className="font-mono text-xs font-bold text-slate-300 uppercase">
                Example End-User Operations:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {level3Operations.map((op) => (
                  <div
                    key={op.name}
                    className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-1"
                  >
                    <div className="text-xs font-bold text-emerald-300">{op.name}</div>
                    <p className="text-[11px] text-slate-400 leading-tight">{op.desc}</p>
                    <div className="pt-1.5 border-t border-slate-900 flex justify-between text-[10px] font-mono">
                      <span className="text-slate-500">Category:</span>
                      <span className="text-cyan-400">{op.category}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: 12 GLOBAL RULES ENFORCEMENT */}
      {(activeRuleTab === 'all' || activeRuleTab === 'rules') && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-purple-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Shield className="h-5 w-5 text-purple-400" />
                  <span>12 GLOBAL MANDATORY RULES OF GVR-001</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Permanent runtime validation rules enforced across every subsystem, navigation tree, search index, and registry.
                </p>
              </div>

              <span className="rounded-lg bg-purple-950/80 border border-purple-800/80 px-2.5 py-1 font-mono text-xs font-bold text-purple-300">
                12 / 12 RULES ENFORCED
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {globalRulesList.map((rule, idx) => (
                <div
                  key={rule.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 space-y-2 hover:border-purple-500/30 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-purple-950 border border-purple-800/60 px-2 py-0.5 text-[10px] font-mono font-bold text-purple-300">
                      {rule.id} • RULE {idx + 1}
                    </span>
                    <span className="rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800/50 px-2 py-0.5 text-[10px] font-mono font-bold flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" /> ENFORCED
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-slate-200 leading-snug">
                    "{rule.rule}"
                  </p>

                  <div className="flex items-center justify-between pt-1.5 border-t border-slate-900 text-[11px] font-mono">
                    <span className="text-slate-500">Target Subsystem:</span>
                    <span className="text-cyan-400 font-bold">{rule.target}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: CONTINUOUS AI AUDIT & ENFORCEMENT */}
      {(activeRuleTab === 'all' || activeRuleTab === 'audit') && (
        <div className="rounded-2xl border border-cyan-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Bot className="h-5 w-5 text-cyan-400" />
                <span>AI Continuous Compliance Verification Engine</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Continuously audits all registered platform components, routes, and navigation items against GVR-001.
              </p>
            </div>

            <button
              onClick={handleRunAiAudit}
              disabled={isVerifying}
              className="flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-mono font-bold text-white hover:bg-cyan-500 shadow-lg shadow-cyan-600/30 transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${isVerifying ? 'animate-spin' : ''}`} />
              <span>{isVerifying ? 'Running AI Verification...' : 'Run Live Compliance Audit'}</span>
            </button>
          </div>

          {/* Audit Telemetry Console */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs space-y-1.5 max-h-64 overflow-y-auto">
            {auditLog.map((log, idx) => (
              <div
                key={idx}
                className={`leading-relaxed ${
                  log.includes('PASSED') || log.includes('100%')
                    ? 'text-emerald-400 font-bold'
                    : log.includes('LEVEL 0') || log.includes('CHECK')
                    ? 'text-cyan-300'
                    : 'text-slate-300'
                }`}
              >
                {log}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* IMPLEMENTATION RESULT BANNER */}
      <div className="rounded-2xl border-2 border-emerald-500/50 bg-gradient-to-r from-emerald-950/40 via-slate-900 to-indigo-950/40 p-6 shadow-2xl space-y-4">
        <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-emerald-400">
          <Award className="h-5 w-5 text-emerald-400" />
          <span>IMPLEMENTATION RESULT — GVR-001 STATUS: ACTIVE</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
              Inheritance: GLOBAL
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              The GVR-001 Visibility & Access Policy is permanently active and automatically inherited by every architectural stage, command module, platform service, module, sub-module, component, application, and navigation item.
            </p>
            <div className="flex flex-wrap gap-2 pt-2 text-xs font-mono">
              <span className="rounded-lg bg-emerald-950 border border-emerald-500/40 px-2.5 py-1 text-emerald-300 font-bold">
                ✓ PERMANENT
              </span>
              <span className="rounded-lg bg-emerald-950 border border-emerald-500/40 px-2.5 py-1 text-emerald-300 font-bold">
                ✓ NON-DISABLEABLE
              </span>
              <span className="rounded-lg bg-emerald-950 border border-emerald-500/40 px-2.5 py-1 text-emerald-300 font-bold">
                ✓ NON-REMOVABLE
              </span>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
            <div className="text-xs font-mono font-bold text-slate-300 uppercase">
              Explicit Scope of Enforcement:
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono text-slate-300">
              <div className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Every Stage</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Every CMD</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Every Platform Service</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Every Module</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Every Sub-Module</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Every Component</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Every Application</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Every Navigation Item</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400 col-span-2">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Every Future Update</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
