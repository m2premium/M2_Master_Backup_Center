import {
  DevProject,
  AiStudioMessage,
  AiStudioSnapshotRecord,
  AiStudioRestorePoint,
  AiStudioVersionRecord,
  AiStudioHealthStatus,
  AiStudioAuditEntry,
} from '../types';

export const INITIAL_AI_STUDIO_VERSIONS: AiStudioVersionRecord[] = [
  {
    version: '1.0.0',
    releaseDate: '2026-08-07 02:00:00',
    status: 'ACTIVE',
    changelog: [
      'MODULE-002: AI STUDIO (AI-STUDIO-MODULE-001) official V1.0.0 release',
      'Independent module architecture with Zero-Trust GVR compliance',
      'Integrated Multi-Provider Engine: Google Gemini, OpenAI, Local AI',
      'Live AI Console with 4 AI Modes: CHAT, SEARCH, CODE REVIEW, EXECUTION',
      'Controlled command receiving & 9-point safety verification pipeline',
      'Bottom-docked live interactive preview with browser simulation',
      '11-step verified project continuation and import pipeline',
      'Theme Manager & CVE visibility integration',
    ],
    snapshotId: 'SNAP-AI-MOD02-V100-INIT',
  },
  {
    version: '0.9.0-BETA',
    releaseDate: '2026-07-28 14:00:00',
    status: 'SUPERSEDED',
    changelog: [
      'Initial prototype AI Studio console (Superseded by AI-STUDIO-MODULE-001 V1.0.0)',
      'Basic prompt runner and template generator',
    ],
    snapshotId: 'SNAP-AI-MOD02-V090-LEGACY',
  },
];

export const INITIAL_AI_STUDIO_HEALTH: AiStudioHealthStatus = {
  overall: 'HEALTHY',
  moduleHealth: {
    name: 'AI Studio Core Module',
    status: 'HEALTHY',
    detail: 'AI-STUDIO-MODULE-001 active. GVR-001 governing rules verified.',
    lastChecked: 'Just now',
  },
  aiProviderHealth: {
    name: 'AI Provider Gateways',
    status: 'HEALTHY',
    detail: 'Gemini 2.5 Pro (Connected / 98ms), OpenAI GPT-4o (Connected / 120ms), Local AI (Standby).',
    lastChecked: 'Just now',
  },
  consoleHealth: {
    name: 'Live AI Interactive Console',
    status: 'HEALTHY',
    detail: 'Real-time WebSocket & server-side streaming engine operational with zero packet loss.',
    lastChecked: 'Just now',
  },
  previewHealth: {
    name: 'Live Development Preview',
    status: 'HEALTHY',
    detail: 'Sandboxed iframe engine responsive. Hot reload bridge synchronized.',
    lastChecked: 'Just now',
  },
  projectHealth: {
    name: 'Active Project State',
    status: 'HEALTHY',
    detail: 'All AST nodes validated. 0 unresolved dependencies.',
    lastChecked: 'Just now',
  },
  dependencyHealth: {
    name: 'Dependency & CVE Scanner',
    status: 'HEALTHY',
    detail: '0 circular dependencies. 0 high-risk CVEs detected across packages.',
    lastChecked: 'Just now',
  },
  storageHealth: {
    name: 'Snapshot & Workspace Storage',
    status: 'HEALTHY',
    detail: 'Encrypted storage allocation: 34.2 MB / 2048 MB used.',
    lastChecked: 'Just now',
  },
  importExportHealth: {
    name: 'Import / Export Pipeline',
    status: 'HEALTHY',
    detail: 'Tar/Zip manifest unpacking engine verified with secret sanitization.',
    lastChecked: 'Just now',
  },
  backupHealth: {
    name: 'Backup Engine',
    status: 'HEALTHY',
    detail: 'Automated SHA-256 integrity snapshots enabled on every state change.',
    lastChecked: 'Just now',
  },
  restoreHealth: {
    name: 'Crash Recovery Engine',
    status: 'HEALTHY',
    detail: 'Last verified point-in-time recovery image verified: RESTORE-PT-AI-001.',
    lastChecked: 'Just now',
  },
  buildEnvHealth: {
    name: 'Build & Compilation Sandbox',
    status: 'HEALTHY',
    detail: 'Node.js, TypeScript 5.4, Vite 5.3 runtime environments certified.',
    lastChecked: 'Just now',
  },
};

export const INITIAL_AI_STUDIO_AUDIT: AiStudioAuditEntry[] = [
  {
    id: 'AUD-AI-MOD02-001',
    timestamp: '2026-08-07 02:00:00',
    operator: 'Owner Super Admin (mm.yongcoder@gmail.com)',
    action: 'MODULE_002_INITIALIZATION',
    details: 'AI STUDIO (AI-STUDIO-MODULE-001 V1.0.0) initialized and registered as Permanent Independent Real Module under NAV-003 -> BUILD.',
    severity: 'SUCCESS',
    verified: true,
    integrityHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  },
  {
    id: 'AUD-AI-MOD02-002',
    timestamp: '2026-08-07 02:00:05',
    operator: 'Global Registry Engine (REG-000)',
    action: 'DUPLICATE_PROTECTION_CHECK',
    details: 'Scanned Module, Asset, Navigation, Version registries. Superseded prototype V0.9.0-BETA and preserved in recovery history. 1 Active instance enforced.',
    severity: 'INFO',
    verified: true,
    integrityHash: '5f4dcc3b5aa765d61d8327deb882cf99b7f5255476a2ca5b8c94627ea0b2e2d9',
  },
  {
    id: 'AUD-AI-MOD02-003',
    timestamp: '2026-08-07 02:01:20',
    operator: 'Security Guard Engine (KM-005)',
    action: 'AUTOMATIC_SNAPSHOT_CREATION',
    details: 'Pre-flight safety snapshot SNAP-AI-MOD02-V100-INIT created and verified with SHA-256 checksum.',
    severity: 'SUCCESS',
    verified: true,
    integrityHash: 'a89c8a9f3b123984e12e847c1f885e3e29910d6e6a64f3319cf88ef251b83d1c',
  },
];

export const INITIAL_AI_STUDIO_SNAPSHOTS: AiStudioSnapshotRecord[] = [
  {
    id: 'SNAP-AI-MOD02-V100-INIT',
    operationId: 'OP-INIT-AI-001',
    operationType: 'MODULE_INITIALIZE',
    moduleVersion: '1.0.0',
    timestamp: '2026-08-07 02:00:00',
    status: 'VERIFIED',
    integritySha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    restorePointId: 'RESTORE-PT-AI-001',
    projectStateSummary: '4 Active Projects, 0 Unresolved Conflicts',
    configStateSummary: 'Theme: System & Dev App Synced, Security: Zero-Trust Active',
    dependencyStateSummary: 'All 3 AI Providers Verified, 0 CVEs',
    registryStateSummary: 'REG-002, REG-003, REG-014 Registered',
  },
];

export const INITIAL_AI_STUDIO_RESTORE_POINTS: AiStudioRestorePoint[] = [
  {
    id: 'RESTORE-PT-AI-001',
    snapshotId: 'SNAP-AI-MOD02-V100-INIT',
    createdAt: '2026-08-07 02:00:00',
    createdBy: 'Owner Super Admin',
    reason: 'Initial Clean Module 02 Baseline Deployment',
    verified: true,
  },
];

export const INITIAL_AI_STUDIO_PROJECTS: DevProject[] = [
  {
    id: 'PRJ-AI-001',
    name: 'Enterprise CRM & Lead Intelligence Suite',
    version: '1.0.0',
    type: 'Web App',
    targetPlatform: 'Web',
    status: 'ACTIVE',
    buildStatus: 'READY',
    previewStatus: 'READY',
    backupStatus: 'CURRENT',
    snapshotStatus: 'READY',
    dependenciesStatus: 'VALID',
    location: '/workspace/ai-projects/enterprise-crm',
    template: 'Enterprise CRM Workflow Template',
    environment: 'Dev',
    tags: ['CRM', 'AI-Generated', 'Tailwind', 'Zero-Trust', 'Multi-Tenant'],
    lastModified: '2026-08-07 02:15:00',
    createdAt: '2026-08-07 02:00:00',
    isFrozen: false,
    description: 'Full-stack user workflow application with interactive CRUD operations, status pipeline drawers, deal value estimators, and client contact history.',
    files: [
      {
        id: 'f-crm-01',
        name: 'App.tsx',
        path: '/src/App.tsx',
        size: 3420,
        type: 'file',
        category: 'source',
        language: 'tsx',
        lastModified: '2026-08-07 02:15:00',
        content: `import React, { useState } from 'react';
import { Users, DollarSign, Activity, CheckCircle, Plus, Search, Filter } from 'lucide-react';

const INITIAL_LEADS = [
  { id: 'LD-101', name: 'Acme Global Logistics', contact: 'Sarah Jenkins', value: '$45,000', stage: 'Negotiation', probability: '85%' },
  { id: 'LD-102', name: 'Apex Financial Technologies', contact: 'David Ross', value: '$120,000', stage: 'Proposal Sent', probability: '60%' },
  { id: 'LD-103', name: 'Starlight Medical Systems', contact: 'Dr. Emily Vance', value: '$85,000', stage: 'Discovery', probability: '40%' },
];

export function CrmApplication() {
  const [leads, setLeads] = useState(INITIAL_LEADS);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLeads = leads.filter(l => l.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="p-6 bg-slate-950 text-slate-100 rounded-xl border border-slate-800 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-cyan-400">Enterprise CRM & Lead Intelligence</h2>
          <p className="text-xs text-slate-400">AI-Assisted Workflow & Customer Relationship Management</p>
        </div>
        <button className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all">
          <Plus className="w-3.5 h-3.5" /> New Lead
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
          <div className="text-xs text-slate-400">Total Pipeline Value</div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">$250,000</div>
        </div>
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
          <div className="text-xs text-slate-400">Active Deals</div>
          <div className="text-2xl font-bold text-cyan-400 mt-1">{leads.length}</div>
        </div>
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
          <div className="text-xs text-slate-400">Average Win Probability</div>
          <div className="text-2xl font-bold text-indigo-400 mt-1">61.6%</div>
        </div>
      </div>

      <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search leads..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 w-full focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="divide-y divide-slate-800">
          {filteredLeads.map(lead => (
            <div key={lead.id} className="py-3 flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-200">{lead.name}</div>
                <div className="text-xs text-slate-400">Contact: {lead.contact}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-mono font-bold text-cyan-300">{lead.value}</div>
                <div className="text-[10px] text-emerald-400">{lead.stage} ({lead.probability})</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}`,
      },
      {
        id: 'f-crm-02',
        name: 'package.json',
        path: '/package.json',
        size: 890,
        type: 'file',
        category: 'config',
        language: 'json',
        lastModified: '2026-08-07 02:00:00',
        content: `{\n  "name": "enterprise-crm",\n  "version": "1.0.0",\n  "dependencies": {\n    "react": "^18.3.1",\n    "lucide-react": "^0.344.0"\n  }\n}`,
      },
    ],
    dependencies: [
      {
        id: 'dep-crm-01',
        name: 'react',
        version: '^18.3.1',
        latestVersion: '^18.3.1',
        isDev: false,
        status: 'VALID',
        cveRisk: 'NONE',
        license: 'MIT',
        targetCompatibility: ['Web'],
      },
      {
        id: 'dep-crm-02',
        name: 'lucide-react',
        version: '^0.344.0',
        latestVersion: '^0.344.0',
        isDev: false,
        status: 'VALID',
        cveRisk: 'NONE',
        license: 'ISC',
        targetCompatibility: ['Web'],
      },
    ],
    config: {
      port: 3000,
      bundler: 'Vite 5.3',
      targetEcma: 'ES2022',
      strictMode: true,
      enableSourceMaps: true,
      buildOutputDir: 'dist',
      themeId: 'theme-slate',
      aiHandoffReady: true,
      securityPolicies: ['GVR-001'],
      envVars: [
        { key: 'VITE_API_ENDPOINT', value: 'https://api.crm.internal', isSecret: false },
        { key: 'CRM_ENCRYPTION_KEY', value: 'crm_sec_hash_998124', isSecret: true },
      ],
    },
    backups: [],
    snapshots: [],
    buildHistory: [],
    auditHistory: [],
    versions: [
      {
        version: '1.0.0',
        releaseDate: '2026-08-07 02:00:00',
        status: 'ACTIVE',
        changelog: ['Initial AI Studio release'],
        snapshotId: 'SNAP-CRM-V100',
        canRollback: false,
      },
    ],
  },
  {
    id: 'PRJ-AI-002',
    name: 'Executive Analytics & Telemetry Dashboard',
    version: '1.0.0',
    type: 'Full Stack',
    targetPlatform: 'Web',
    status: 'ACTIVE',
    buildStatus: 'READY',
    previewStatus: 'READY',
    backupStatus: 'CURRENT',
    snapshotStatus: 'READY',
    dependenciesStatus: 'VALID',
    location: '/workspace/ai-projects/analytics-dashboard',
    template: 'Executive KPI Analytics Template',
    environment: 'Dev',
    tags: ['Analytics', 'Telemetry', 'Charts', 'AI-Generated'],
    lastModified: '2026-08-07 02:20:00',
    createdAt: '2026-08-07 02:00:00',
    isFrozen: false,
    description: 'High-density telemetry dashboard featuring live data streaming, error tracking charts, system health gauges, and AI incident summarization.',
    files: [
      {
        id: 'f-dsh-01',
        name: 'Dashboard.tsx',
        path: '/src/Dashboard.tsx',
        size: 2840,
        type: 'file',
        category: 'source',
        language: 'tsx',
        lastModified: '2026-08-07 02:20:00',
        content: `// Executive Telemetry Dashboard generated by AI Studio
export function ExecutiveDashboard() {
  return <div className="p-6 bg-slate-900 text-white">Telemetry Dashboard Operational</div>;
}`,
      },
    ],
    dependencies: [
      {
        id: 'dep-dsh-01',
        name: 'react',
        version: '^18.3.1',
        latestVersion: '^18.3.1',
        isDev: false,
        status: 'VALID',
        cveRisk: 'NONE',
        license: 'MIT',
        targetCompatibility: ['Web'],
      },
      {
        id: 'dep-dsh-02',
        name: 'recharts',
        version: '^2.12.0',
        latestVersion: '^2.12.0',
        isDev: false,
        status: 'VALID',
        cveRisk: 'NONE',
        license: 'MIT',
        targetCompatibility: ['Web'],
      },
    ],
    config: {
      port: 3000,
      bundler: 'Vite 5.3',
      targetEcma: 'ES2022',
      strictMode: true,
      enableSourceMaps: true,
      buildOutputDir: 'dist',
      themeId: 'theme-slate',
      aiHandoffReady: true,
      securityPolicies: ['GVR-001'],
      envVars: [{ key: 'VITE_TELEMETRY_STREAM', value: 'wss://telemetry.internal', isSecret: false }],
    },
    backups: [],
    snapshots: [],
    buildHistory: [],
    auditHistory: [],
    versions: [],
  },
];

export const INITIAL_AI_CONVERSATION: AiStudioMessage[] = [
  {
    id: 'MSG-001',
    sender: 'system',
    content: 'M2-AI-MASTER MODULE-002: AI STUDIO (AI-STUDIO-MODULE-001 V1.0.0) initialized. Zero-Trust Security, GVR-001 Governance, and Multi-Provider AI Engine online.',
    timestamp: '2026-08-07 02:00:00',
    mode: 'chat',
    provider: 'gemini',
  },
  {
    id: 'MSG-002',
    sender: 'assistant',
    content: 'Welcome to AI STUDIO V1.0.0. I am your autonomous AI development partner. You can chat with me, search codebases, review architectures for security vulnerabilities, or issue natural language development commands to generate full applications with automated snapshot protection.',
    timestamp: '2026-08-07 02:00:02',
    mode: 'chat',
    provider: 'gemini',
  },
];
