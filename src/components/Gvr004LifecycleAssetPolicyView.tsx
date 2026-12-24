import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Archive,
  ArrowRight,
  Award,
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
  EyeOff,
  FileCheck,
  FileCode,
  FileText,
  Fingerprint,
  Flame,
  Globe,
  HardDrive,
  History,
  Info,
  Key,
  KeyRound,
  Layers,
  Layout,
  LifeBuoy,
  Lock,
  LogOut,
  Package,
  Play,
  Power,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Smartphone,
  Sparkles,
  Stethoscope,
  Terminal,
  Upload,
  UserCheck,
  Wrench,
  XCircle,
  Zap,
} from 'lucide-react';

interface Gvr004LifecycleAssetPolicyViewProps {
  onTriggerLifecycleAction?: (actionName: string, assetId: string) => void;
}

export const Gvr004LifecycleAssetPolicyView: React.FC<Gvr004LifecycleAssetPolicyViewProps> = ({
  onTriggerLifecycleAction,
}) => {
  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'scope'
    | 'operations'
    | 'snapshot-pipeline'
    | 'recovery-restore'
    | 'security-invariants'
    | 'interactive-workbench'
  >('overview');

  const [copied, setCopied] = useState(false);
  const [selectedAssetTypeFilter, setSelectedAssetTypeFilter] = useState<string>('ALL');
  const [selectedAssetForWorkbench, setSelectedAssetForWorkbench] = useState<string>('CMD-001');
  const [selectedOperation, setSelectedOperation] = useState<string>('UPDATE');

  // Interactive Workbench Execution State
  const [isProcessing, setIsProcessing] = useState(false);
  const [workbenchOutput, setWorkbenchOutput] = useState<string | null>(null);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(-1);
  const [workbenchLogs, setWorkbenchLogs] = useState<string[]>([
    '[GVR-004 INITIALIZED] Enterprise Lifecycle & Independent Asset Management Engine ready.',
    '[SAFETY PROTOCOL] 12-Step Automatic Snapshot Protection Armed across all 23 Asset Classes.',
    '[ISOLATION ACTIVE] Independent Asset Principle enforced: zero mutation bleed across unrelated components.',
    '[REGISTRY MESH] 14 Core Registries (Asset, Version, Dependency, Snapshot, Audit) synchronized.',
  ]);

  // 23 Asset Categories under Global Scope
  const assetScopes = [
    { category: 'Commands', count: 18, items: ['Phase A CMDs (CMD-001 to CMD-005)', 'Phase B CMDs (CMD-006 to CMD-010)', 'Phase C CMDs (CMD-011 to CMD-018)'] },
    { category: 'Governance & Foundations', count: 8, items: ['GVR Policies (GVR-001 to GVR-004)', 'PBF Desktop Shell (PBF-001)', 'PBF Accordion Engine (PBF-002)', 'PVF Permanent Foundations'] },
    { category: 'Modules & Navigation', count: 12, items: ['CVE Modules', 'Accordion Navigation', 'Accordion Sections', 'Install Modules', 'Visible Modules', 'Hidden Modules', 'Sub-Modules'] },
    { category: 'Components & Packages', count: 15, items: ['Independent Components', 'Asset Packages', 'Themes Customizers', 'Plugins Subsystems'] },
    { category: 'Applications & Workspaces', count: 10, items: ['Multi-Target Applications', 'Development Workspaces', 'Testing Suites', 'Staging Environments', 'Production Assets'] },
    { category: 'Future Registered Assets', count: '∞', items: ['Future Registered Platform Assets (Auto-Inherits GVR-004 via Rule 17)'] },
  ];

  // 8 Standard Lifecycle Operations
  const lifecycleOperations = [
    {
      id: 'OP-01',
      name: 'UPDATE',
      tag: 'STATE MUTATION',
      color: 'emerald',
      desc: 'Preserves asset identity & registry record. Applies approved changes, increments minor/patch version, validates dependencies, architecture, and security, updates docs and logs certified audit.',
      rules: [
        'Preserve asset identity',
        'Preserve asset registry entry',
        'Apply approved changes',
        'Increase appropriate version',
        'Preserve version history',
        'Validate dependencies',
        'Validate architecture & security',
        'Update documentation & audit',
      ],
    },
    {
      id: 'OP-02',
      name: 'UPGRADE',
      tag: 'VERSION PROGRESSION',
      color: 'blue',
      desc: 'Preserves permanent identity while applying approved newer major/minor version. Preserves functionality, validates backward compatibility, updates Version Registry, generates audit record.',
      rules: [
        'Preserve permanent asset identity',
        'Apply approved newer version',
        'Preserve supported functionality',
        'Validate compatibility & dependencies',
        'Update Version Registry',
        'Preserve previous version history',
        'Generate certified audit record',
      ],
    },
    {
      id: 'OP-03',
      name: 'IMPORT',
      tag: 'INBOUND PACKAGE',
      color: 'purple',
      desc: 'Brings portable asset packages into M2-Master. 9-step pre-install inspection (manifest, version, dependencies, security, duplicate detection, AI validation) followed by 8-step registration.',
      rules: [
        'Pre-install: inspect package, manifest, version',
        'Pre-install: duplicate detection & AI scan',
        'Post-install: register asset, version, deps',
        'Post-install: register docs, backup, lifecycle',
        'Post-install: register visibility in CVE',
        'Generate certified audit record',
      ],
    },
    {
      id: 'OP-04',
      name: 'EXPORT',
      tag: 'PORTABLE ARCHIVE',
      color: 'cyan',
      desc: 'Creates a portable, self-contained asset package (definition, config, manifest, docs, compatibility info). Strictly scrubbed: never exposes passwords, secrets, keys, or credentials.',
      rules: [
        'Export asset definition, ID, version, config',
        'Export manifest, docs, integrity info',
        'Sanitize: NO passwords or API secrets',
        'Sanitize: NO credentials or encryption keys',
        'Sanitize: NO protected security data',
      ],
    },
    {
      id: 'OP-05',
      name: 'BACKUP',
      tag: 'POINT-IN-TIME STATE',
      color: 'amber',
      desc: 'Independent point-in-time state preservation without requiring unrelated assets to be backed up. Generates Backup ID, integrity checksums, backup manifest, and recovery metadata.',
      rules: [
        'Independent backup per asset',
        'Preserve recoverable state isolation',
        'Generate Backup ID & timestamp',
        'Execute SHA-256 integrity check',
        'Bundle backup manifest & recovery info',
      ],
    },
    {
      id: 'OP-06',
      name: 'RESTORE',
      tag: 'DISASTER RECOVERY',
      color: 'rose',
      desc: '12-step verified restoration workflow to a verified historical snapshot. Creates safety snapshot prior to overwrite, validates dependencies, verifies registry, executes health check & audit.',
      rules: [
        'Select Snapshot -> Verify Snapshot',
        'Create safety snapshot before overwrite',
        'Restore asset & verify dependencies',
        'Verify registry & configuration state',
        'Restart affected asset & health check',
        'Isolate changes to target asset only',
      ],
    },
    {
      id: 'OP-07',
      name: 'VERIFY',
      tag: 'INTEGRITY AUDIT',
      color: 'teal',
      desc: 'Comprehensive 11-point health and integrity assessment across identity, version, code AST, dependencies, architecture, security, registry, docs, and backup availability.',
      rules: [
        'Check identity, version, integrity',
        'Check dependencies & architecture',
        'Check security & registry consistency',
        'Check configuration & documentation',
        'Check backup & recovery availability',
        'Outputs: VERIFIED | WARNING | FAILED',
      ],
    },
    {
      id: 'OP-08',
      name: 'REPLACE',
      tag: 'PERMITTED HOT-SWAP',
      color: 'indigo',
      desc: 'Authorized replacement with hot-swap compatibility. Creates snapshot and restore point, validates replacement package and AI review, obtains authorization, activates and preserves old version in history.',
      rules: [
        'Create snapshot & restore point',
        'Validate replacement package & AI scan',
        'Obtain required authorization',
        'Activate replacement & verify',
        'Preserve previous version in history',
        'Never silently destroy previous state',
      ],
    },
  ];

  // 12-Step Snapshot Protection Pipeline
  const snapshotPipelineSteps = [
    { step: 1, name: 'Create Snapshot', desc: 'Atomic memory and state dump captured in isolated buffer.' },
    { step: 2, name: 'Verify Snapshot', desc: 'SHA-256 cryptographic checksum calculation and payload validation.' },
    { step: 3, name: 'Save Snapshot', desc: 'Persisted to immutable local snapshot ledger with timestamp.' },
    { step: 4, name: 'Create Restore Point', desc: 'Registers unique restore point handle in Recovery Registry.' },
    { step: 5, name: 'Verify Restore Point', desc: 'Simulates mock rehydration to ensure 100% recoverable state.' },
    { step: 6, name: 'Record Operation ID', desc: 'Binds unique cryptographic UUID to the current transaction.' },
    { step: 7, name: 'Record Asset Version', desc: 'Locks base semantic version (e.g., 2.0.0).' },
    { step: 8, name: 'Record Asset State', desc: 'Captures full active properties, flags, and internal buffers.' },
    { step: 9, name: 'Record Dependency State', desc: 'Freezes active dependency DAG graph and version pins.' },
    { step: 10, name: 'Record Registry State', desc: 'Snapshots entries across all 14 global registries.' },
    { step: 11, name: 'Record Configuration State', desc: 'Captures environment flags, configs, and layout bounds.' },
    { step: 12, name: 'Generate Recovery Metadata', desc: 'Generates rollback manifest and arms auto-abort trigger.' },
  ];

  // 12-Step Restore Flow
  const restoreFlowSteps = [
    '1. SELECT SNAPSHOT',
    '2. VERIFY SNAPSHOT',
    '3. CREATE SAFETY SNAPSHOT',
    '4. RESTORE ASSET',
    '5. VERIFY ASSET',
    '6. VERIFY DEPENDENCIES',
    '7. VERIFY REGISTRY',
    '8. VERIFY CONFIGURATION',
    '9. RESTART AFFECTED ASSET',
    '10. HEALTH CHECK',
    '11. AUDIT',
    '12. RESTORE COMPLETE',
  ];

  // 14 Integrated Registries
  const integratedRegistries = [
    'Asset Registry',
    'Module Registry',
    'Command Registry',
    'GVR Registry',
    'PBF Registry',
    'Package Registry',
    'Version Registry',
    'Dependency Registry',
    'Backup Registry',
    'Snapshot Registry',
    'Restore Registry',
    'Visibility Registry',
    'Navigation Registry',
    'Audit Registry',
  ];

  const fullGvr004PolicyText = `══════════════════════════════════════════════════════════════════════
M2-MASTER V2.0.0

GLOBAL GOVERNING RULE
GVR-004

ENTERPRISE LIFECYCLE & INDEPENDENT ASSET MANAGEMENT POLICY

Version:
1.0.0

Status:
PERMANENT

Priority:
CRITICAL

Inheritance:
GLOBAL

══════════════════════════════════════════════════════════════════════

PURPOSE

Establish one global lifecycle-management standard
for every registered asset in M2-Master.

Every platform asset shall be independently
manageable without changing the identity or
architecture of unrelated assets.

This rule applies to assets installed directly,
indirectly, imported, generated, integrated or
created in the platform.

══════════════════════════════════════════════════════

GLOBAL ASSET SCOPE

This policy applies to:

• Phase A CMDs
• Phase B CMDs
• Phase C CMDs
• GVRs
• PBF Foundations
• PVF/Permanent Foundations
• CVE Modules
• Accordion Navigation
• Accordion Navigation Sections
• Install Modules
• Visible Modules
• Hidden Modules
• Sub-Modules
• Components
• Packages
• Themes
• Plugins
• Applications
• Workspaces
• Development Assets
• Testing Assets
• Staging Assets
• Production Assets
• Future Registered Platform Assets

Any future registered asset shall automatically
inherit this policy.

══════════════════════════════════════════════════════

INDEPENDENT ASSET PRINCIPLE

Every registered asset shall have its own:

• Asset ID
• Asset Name
• Asset Type
• Version
• Status
• Lifecycle Record
• Dependency Record
• Registry Record
• Documentation Record
• Backup Record
• Snapshot Record
• Audit Record

An operation performed on one asset shall not
automatically modify unrelated assets.

══════════════════════════════════════════════════════

STANDARD LIFECYCLE OPERATIONS

Every eligible asset shall support:

✓ UPDATE
✓ UPGRADE
✓ IMPORT
✓ EXPORT
✓ BACKUP
✓ RESTORE
✓ VERIFY

Where replacement is technically applicable:

✓ REPLACE

The platform shall determine which operations are
supported by the asset type while preserving this
global lifecycle standard.

══════════════════════════════════════════════════════

UPDATE

UPDATE shall:

• Preserve the asset identity.
• Preserve the asset registry entry.
• Apply approved changes.
• Increase the appropriate version.
• Preserve version history.
• Validate dependencies.
• Validate architecture.
• Validate security.
• Update documentation.
• Generate an audit record.

══════════════════════════════════════════════════════

UPGRADE

UPGRADE shall:

• Preserve the permanent asset identity.
• Apply the approved newer version.
• Preserve supported functionality.
• Validate compatibility.
• Validate dependencies.
• Update the Version Registry.
• Preserve previous version history.
• Generate an audit record.

══════════════════════════════════════════════════════

IMPORT

IMPORT shall allow an asset package to be brought
into M2-Master.

Before installation:

• Inspect package.
• Validate manifest.
• Validate identity.
• Validate version.
• Validate dependencies.
• Execute security validation.
• Execute duplicate detection.
• Execute architecture validation.
• Execute AI validation.

After successful import:

• Register asset.
• Register version.
• Register dependencies.
• Register documentation.
• Register lifecycle state.
• Register backup state.
• Register visibility state where applicable.
• Generate audit record.

══════════════════════════════════════════════════════

EXPORT

EXPORT shall create a portable asset package.

Where applicable, the export shall contain:

• Asset Definition
• Asset ID
• Asset Type
• Version
• Configuration
• Dependencies
• Manifest
• Documentation
• Compatibility Information
• Integrity Information
• Required Registry Information

Export shall NOT expose:

• Passwords
• Authentication Secrets
• Private Credentials
• Encryption Keys
• Protected Security Data

══════════════════════════════════════════════════════

BACKUP

Every eligible asset shall support independent
backup.

The backup shall preserve the asset's recoverable
state without requiring unrelated assets to be
backed up.

Each backup shall contain:

• Backup ID
• Asset ID
• Asset Version
• Timestamp
• Integrity Check
• Backup Manifest
• Recovery Information

══════════════════════════════════════════════════════

AUTOMATIC SNAPSHOT PROTECTION

Before every state-changing operation:

• UPDATE
• UPGRADE
• IMPORT
• REPLACE
• RESTORE

the platform shall automatically:

1. Create Snapshot.
2. Verify Snapshot.
3. Save Snapshot.
4. Create Restore Point.
5. Verify Restore Point.
6. Record Operation ID.
7. Record Asset Version.
8. Record Asset State.
9. Record Dependency State.
10. Record Registry State.
11. Record Configuration State.
12. Generate recovery metadata.

The operation shall not proceed if the required
recovery point cannot be safely created.

══════════════════════════════════════════════════════

CRASH & FAILURE RECOVERY

If any lifecycle operation:

• Crashes
• Fails
• Is interrupted
• Produces an integrity error
• Produces an invalid dependency state
• Produces an invalid registry state

the platform shall:

• Stop the failed operation.
• Prevent partial completion.
• Preserve the failure record.
• Preserve the audit record.
• Preserve the pre-operation snapshot.
• Mark the operation FAILED or INTERRUPTED.
• Offer restoration of the last verified state.

══════════════════════════════════════════════════════

RESTORE

RESTORE shall allow the authorized administrator
to restore an asset to a verified previous state.

Process:

SELECT SNAPSHOT
↓
VERIFY SNAPSHOT
↓
CREATE SAFETY SNAPSHOT
↓
RESTORE ASSET
↓
VERIFY ASSET
↓
VERIFY DEPENDENCIES
↓
VERIFY REGISTRY
↓
VERIFY CONFIGURATION
↓
RESTART AFFECTED ASSET
↓
HEALTH CHECK
↓
AUDIT
↓
RESTORE COMPLETE

Only the selected asset and its required
dependencies shall be affected.

══════════════════════════════════════════════════════

REPLACE

Where replacement is permitted for an asset:

• Create Snapshot.
• Create Restore Point.
• Validate replacement package.
• Validate compatibility.
• Validate dependencies.
• Execute security validation.
• Execute AI validation.
• Obtain required authorization.
• Activate replacement.
• Verify replacement.
• Preserve previous version in history.
• Generate audit record.

Replacement shall never silently destroy the
previous recoverable state.

══════════════════════════════════════════════════════

VERIFY

Every eligible asset shall support verification.

Verification shall check:

• Identity
• Version
• Integrity
• Dependencies
• Architecture
• Security
• Registry
• Configuration
• Documentation
• Backup availability
• Recovery availability

Possible results:

VERIFIED
WARNING
VERIFICATION FAILED

══════════════════════════════════════════════════════

PERMANENT ASSET PROTECTION

Permanent assets shall retain their permanent
identity.

The following operations are NOT permitted unless
a higher-priority governing policy explicitly
authorizes them:

• Delete
• Remove
• Rename

For permanent assets:

Update, Upgrade, Import, Export, Backup,
Restore, Verify and applicable Replace remain
available.

The lifecycle system shall never interpret
"independent" as "removable."

══════════════════════════════════════════════════════

VISIBILITY INDEPENDENCE

Lifecycle management shall remain independent from
visibility management.

An asset may be:

INSTALLED + HIDDEN
INSTALLED + VISIBLE
IMPORTED + HIDDEN
IMPORTED + VISIBLE
PROTECTED + HIDDEN

The CVE module shall control visibility.

This rule shall not automatically expose hidden
CMDs, GVRs, PBFs or internal components.

══════════════════════════════════════════════════════

VERSION MANAGEMENT

Every lifecycle operation shall use the
Version Registry.

The platform shall prevent:

• Duplicate version registration.
• Untracked version changes.
• Invalid version transitions.
• Unregistered replacements.
• Unverified imports.
• Unverified upgrades.

Previous versions shall remain traceable according
to the platform's retention policy.

══════════════════════════════════════════════════════

DEPENDENCY MANAGEMENT

Before UPDATE, UPGRADE, IMPORT or REPLACE:

• Scan dependencies.
• Validate compatibility.
• Detect conflicts.
• Detect missing dependencies.
• Detect circular dependencies.
• Validate affected components.

A lifecycle operation shall not proceed when
critical dependency validation fails.

══════════════════════════════════════════════════════

AI VALIDATION

Where AI validation is enabled, lifecycle operations
shall use AI to assist with:

• Code/package inspection
• Security analysis
• Duplicate detection
• Dependency analysis
• Architecture validation
• Compatibility analysis
• Risk detection
• Recovery validation

AI shall not bypass authorization requirements.

══════════════════════════════════════════════════════

AUDIT

Every lifecycle operation shall generate an audit
record containing:

• Operation ID
• Asset ID
• Asset Version
• Previous Version
• New Version
• Operation Type
• Administrator
• Timestamp
• Result
• Snapshot ID
• Restore Point ID
• Validation Results
• Failure Information
• Recovery Information

Certified audit records shall not be directly
edited or deleted.

══════════════════════════════════════════════════════

REGISTRY INTEGRATION

Integrate this policy with:

• Asset Registry
• Module Registry
• Command Registry
• GVR Registry
• PBF Registry
• Package Registry
• Version Registry
• Dependency Registry
• Backup Registry
• Snapshot Registry
• Restore Registry
• Visibility Registry
• Navigation Registry
• Audit Registry

══════════════════════════════════════════════════════

GLOBAL INHERITANCE

Automatically apply this policy to:

• Existing registered assets.
• Newly installed assets.
• Newly imported assets.
• Newly generated assets.
• Future modules.
• Future foundations.
• Future commands.
• Future GVRs.
• Future applications.
• Future platform versions.

══════════════════════════════════════════════════════

LIFECYCLE SAFETY RULE

NO STATE-CHANGING OPERATION WITHOUT:

• Verified Snapshot
• Verified Restore Point
• Dependency Validation
• Security Validation
• Architecture Validation
• Required Authorization

If any required protection fails:

ABORT OPERATION

Do not continue partially.

══════════════════════════════════════════════════════

IMPLEMENTATION RESULT

Rule ID:
GVR-004

Name:
Enterprise Lifecycle & Independent Asset Management Policy

Version:
1.0.0

Status:
PERMANENT

Inheritance:
GLOBAL

Mandatory:
YES

Scope:
ALL REGISTERED PLATFORM ASSETS

══════════════════════════════════════════════════════
END OF GVR-004
══════════════════════════════════════════════════════`;

  const handleCopyPolicy = () => {
    navigator.clipboard.writeText(fullGvr004PolicyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPolicy = () => {
    const element = document.createElement('a');
    const file = new Blob([fullGvr004PolicyText], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = 'M2_GLOBAL_GOVERNING_RULE_GVR-004_LIFECYCLE_POLICY.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleRunWorkbenchOperation = async () => {
    setIsProcessing(true);
    setActiveStepIndex(0);
    setWorkbenchOutput(`Starting GVR-004 Compliant ${selectedOperation} on [${selectedAssetForWorkbench}]...`);

    // Simulate 12-Step Snapshot Protection Execution
    for (let i = 0; i < 12; i++) {
      setActiveStepIndex(i);
      await new Promise((r) => setTimeout(r, 120));
    }

    const timestamp = new Date().toLocaleTimeString();
    const opId = `OP-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    const snapId = `SNP-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const completionMsg = `[${timestamp}] SUCCESS: ${selectedOperation} on ${selectedAssetForWorkbench} completed (OpID: ${opId}). Snapshot verified (${snapId}). Audit ledger appended.`;
    setWorkbenchOutput(completionMsg);
    setWorkbenchLogs((prev) => [completionMsg, ...prev]);
    setIsProcessing(false);
    setActiveStepIndex(-1);

    if (onTriggerLifecycleAction) {
      onTriggerLifecycleAction(selectedOperation, selectedAssetForWorkbench);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Official Master Specification Banner */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-emerald-500/50 bg-gradient-to-br from-slate-950 via-emerald-950/30 to-slate-900 p-6 shadow-2xl">
        <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 h-64 w-64 rounded-full bg-cyan-500/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          {/* Header Badges */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/30 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-emerald-500 px-3 py-1 font-mono text-xs font-black uppercase tracking-wider text-slate-950 shadow">
                M2-MASTER V2.0.0
              </span>
              <span className="rounded-lg border border-emerald-500/50 bg-emerald-500/20 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
                RULE ID: GVR-004
              </span>
              <span className="rounded-lg border border-cyan-500/40 bg-cyan-500/20 px-2.5 py-1 font-mono text-xs font-bold text-cyan-300 flex items-center gap-1">
                <Boxes className="h-3.5 w-3.5" /> LIFECYCLE & ASSETS
              </span>
              <span className="rounded-lg border border-amber-500/40 bg-amber-500/20 px-2.5 py-1 font-mono text-xs font-black text-amber-300">
                VERSION: 1.0.0
              </span>
              <span className="rounded-lg border border-red-500/40 bg-red-500/20 px-2.5 py-1 font-mono text-xs font-black text-red-300">
                PRIORITY: CRITICAL
              </span>
              <span className="rounded-lg border border-purple-500/40 bg-purple-500/20 px-2.5 py-1 font-mono text-xs font-black text-purple-300">
                INHERITANCE: GLOBAL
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
                <Download className="h-3.5 w-3.5 text-cyan-400" />
                <span>Export TXT</span>
              </button>
            </div>
          </div>

          {/* Master Title */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-widest text-emerald-400 uppercase">
              <Boxes className="h-4 w-4 text-emerald-400" />
              GLOBAL GOVERNING RULE • ENTERPRISE LIFECYCLE & INDEPENDENT ASSET MANAGEMENT POLICY
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Enterprise Lifecycle & Independent Asset Management Policy (GVR-004)
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-4xl leading-relaxed">
              Establishes one universal lifecycle-management standard for every registered asset in M2-Master. Guarantees independent management without mutating unrelated components, binds 8 standard operations with mandatory 12-step snapshot protection, permanent asset safeguards, and visibility decoupling.
            </p>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="rounded-xl border border-emerald-500/20 bg-slate-900/80 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Universal Scope</div>
              <div className="text-sm font-bold font-mono text-emerald-400 flex items-center gap-1.5 mt-0.5">
                <Layers className="h-3.5 w-3.5 text-emerald-400" />
                23 ASSET CLASSES
              </div>
            </div>
            <div className="rounded-xl border border-emerald-500/20 bg-slate-900/80 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Lifecycle Operations</div>
              <div className="text-sm font-bold font-mono text-cyan-300 mt-0.5">
                8 STANDARDIZED OPS
              </div>
            </div>
            <div className="rounded-xl border border-emerald-500/20 bg-slate-900/80 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Safety Gate</div>
              <div className="text-sm font-bold font-mono text-amber-300 mt-0.5">
                12-STEP SNAPSHOT LOCK
              </div>
            </div>
            <div className="rounded-xl border border-emerald-500/20 bg-slate-900/80 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Registries Mesh</div>
              <div className="text-sm font-bold font-mono text-purple-300 mt-0.5">
                14 REGISTRIES BOUND
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Purpose Decree Callout */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg space-y-2">
        <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
          <Fingerprint className="h-4 w-4 text-emerald-400" />
          <span>PURPOSE & INDEPENDENT ASSET PRINCIPLE</span>
        </div>
        <p className="text-sm font-medium text-slate-200 leading-relaxed font-sans">
          "Establish one global lifecycle-management standard for every registered asset in M2-Master. Every platform asset shall be independently manageable without changing the identity or architecture of unrelated assets. This rule applies to assets installed directly, indirectly, imported, generated, integrated or created in the platform."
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
          onClick={() => setActiveTab('scope')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'scope'
              ? 'bg-cyan-600 text-white shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          Asset Scope Matrix (23 Classes)
        </button>
        <button
          onClick={() => setActiveTab('operations')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'operations'
              ? 'bg-indigo-600 text-white shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          8 Standard Operations
        </button>
        <button
          onClick={() => setActiveTab('snapshot-pipeline')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'snapshot-pipeline'
              ? 'bg-amber-600 text-slate-950 font-black shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          12-Step Snapshot Protection
        </button>
        <button
          onClick={() => setActiveTab('recovery-restore')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'recovery-restore'
              ? 'bg-rose-600 text-white shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          Crash Recovery & Restore
        </button>
        <button
          onClick={() => setActiveTab('security-invariants')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'security-invariants'
              ? 'bg-purple-600 text-white shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          Permanent & Visibility Rules
        </button>
        <button
          onClick={() => setActiveTab('interactive-workbench')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'interactive-workbench'
              ? 'bg-emerald-500 text-slate-950 font-black shadow-lg'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Play className="h-3 w-3" />
          Interactive Lifecycle Workbench
        </button>
      </div>

      {/* SECTION 1: POLICY OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-emerald-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 font-mono text-sm font-black text-emerald-300 border border-emerald-500/40">
                  <Boxes className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <span>INDEPENDENT ASSET MANAGEMENT PRINCIPLE</span>
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-mono text-emerald-300 border border-emerald-500/40">
                      ZERO MUTATION BLEED
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Guarantees strict isolation: operating on one asset never modifies the architecture of unrelated components.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-emerald-950 border border-emerald-800/80 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300 flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5" /> 100% ISOLATED
                </span>
              </div>
            </div>

            {/* 12 Independent Asset Metadata Attributes Grid */}
            <div className="space-y-2">
              <div className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
                Every registered asset maintains 12 independent records:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 text-xs font-mono">
                {[
                  '1. Asset ID',
                  '2. Asset Name',
                  '3. Asset Type',
                  '4. Version',
                  '5. Status',
                  '6. Lifecycle Record',
                  '7. Dependency Record',
                  '8. Registry Record',
                  '9. Documentation Record',
                  '10. Backup Record',
                  '11. Snapshot Record',
                  '12. Audit Record',
                ].map((rec, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-lg border border-slate-800 bg-slate-950 text-slate-300 flex items-center gap-1.5"
                  >
                    <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate">{rec}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Invariant Statement */}
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 text-xs font-sans text-emerald-200">
              <strong className="font-mono text-emerald-300">CORE INVARIANT:</strong> An operation performed on one asset shall not automatically modify unrelated assets. All lifecycle mutations are bounded to the target asset ID and its declared dependencies.
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: GLOBAL ASSET SCOPE (23 ASSET CLASSES) */}
      {(activeTab === 'overview' || activeTab === 'scope') && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-cyan-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Layers className="h-5 w-5 text-cyan-400" />
                  <span>UNIVERSAL ASSET SCOPE (23 REGISTERED ASSET CLASSES)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Universal coverage across direct, indirect, imported, generated, integrated, and future assets.
                </p>
              </div>

              <span className="rounded-lg bg-cyan-950 border border-cyan-800/60 px-2.5 py-1 font-mono text-xs font-bold text-cyan-300">
                100% PLATFORM COVERAGE
              </span>
            </div>

            {/* Scope Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {assetScopes.map((scope, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-800 bg-slate-950/90 p-4 space-y-2.5 hover:border-cyan-500/50 transition-all"
                >
                  <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                    <span className="text-xs font-bold text-cyan-300 font-mono uppercase">{scope.category}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                      {scope.count} Classes
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {scope.items.map((item, i) => (
                      <div key={i} className="text-xs text-slate-300 flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-slate-950 p-3 border border-slate-800 text-xs font-mono text-cyan-300 flex items-center gap-2">
              <Zap className="h-4 w-4 text-cyan-400 shrink-0" />
              <span>AUTOMATIC INHERITANCE: Any future registered asset automatically inherits GVR-004 upon registration.</span>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: 8 STANDARD LIFECYCLE OPERATIONS */}
      {(activeTab === 'overview' || activeTab === 'operations') && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-indigo-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Sliders className="h-5 w-5 text-indigo-400" />
                  <span>8 STANDARDIZED LIFECYCLE OPERATIONS</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Universal lifecycle verbs strictly governed with state invariants and security gates.
                </p>
              </div>

              <span className="rounded-lg bg-indigo-950 border border-indigo-800/60 px-2.5 py-1 font-mono text-xs font-bold text-indigo-300">
                8 / 8 SPECIFIED
              </span>
            </div>

            {/* Operations Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {lifecycleOperations.map((op) => (
                <div
                  key={op.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/90 p-4 space-y-2.5 hover:border-indigo-500/50 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-100 font-mono flex items-center gap-1.5">
                        <span className="text-indigo-400">{op.id}</span> • {op.name}
                      </span>
                      <span className="rounded bg-indigo-950 px-1.5 py-0.5 text-[9px] font-mono font-bold text-indigo-300 border border-indigo-800/40">
                        {op.tag}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                      {op.desc}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-900 space-y-1">
                    <div className="text-[10px] font-mono font-semibold text-slate-400 uppercase">
                      Mandatory Rules:
                    </div>
                    {op.rules.slice(0, 3).map((r, i) => (
                      <div key={i} className="text-[10px] text-slate-400 flex items-center gap-1.5">
                        <CheckCircle className="h-3 w-3 text-indigo-400 shrink-0" />
                        <span className="truncate">{r}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: 12-STEP AUTOMATIC SNAPSHOT PROTECTION */}
      {(activeTab === 'overview' || activeTab === 'snapshot-pipeline') && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-amber-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Camera className="h-5 w-5 text-amber-400" />
                  <span>12-STEP AUTOMATIC SNAPSHOT PROTECTION PIPELINE</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Enforced before UPDATE, UPGRADE, IMPORT, REPLACE, and RESTORE. No mutation proceeds if snapshot fails.
                </p>
              </div>

              <span className="rounded-lg bg-amber-950 border border-amber-800/60 px-2.5 py-1 font-mono text-xs font-bold text-amber-300">
                MANDATORY PRE-MUTATION GATE
              </span>
            </div>

            {/* 12 Steps Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {snapshotPipelineSteps.map((s) => (
                <div
                  key={s.step}
                  className={`rounded-xl border p-3 space-y-1 transition-all ${
                    activeStepIndex === s.step - 1
                      ? 'bg-amber-950/80 border-amber-500 shadow-md animate-pulse text-amber-200'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono font-bold">
                    <span className="text-amber-400">STEP {s.step}</span>
                    <span className="text-[10px] text-slate-400">AUTO-ARMED</span>
                  </div>
                  <div className="text-xs font-bold text-slate-100">{s.name}</div>
                  <p className="text-[10px] text-slate-400 font-sans leading-tight">{s.desc}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-3 text-xs font-mono text-red-300 flex items-center gap-2">
              <AlertOctagon className="h-4 w-4 text-red-400 shrink-0" />
              <span>FAILSAFE INVARIANT: If any of the 12 snapshot protection steps fail, the entire operation is immediately aborted. Partial mutations are strictly prevented.</span>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 5: CRASH RECOVERY & 12-STEP RESTORE */}
      {(activeTab === 'overview' || activeTab === 'recovery-restore') && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-rose-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <RotateCcw className="h-5 w-5 text-rose-400" />
                  <span>CRASH & FAILURE RECOVERY + 12-STEP RESTORE PIPELINE</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Autonomous containment upon crash, interruption, or integrity error, with verified restoration flow.
                </p>
              </div>

              <span className="rounded-lg bg-rose-950 border border-rose-800/60 px-2.5 py-1 font-mono text-xs font-bold text-rose-300">
                12-STEP RESTORE
              </span>
            </div>

            {/* 12-Step Restore Flow Diagram */}
            <div className="space-y-2">
              <div className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
                Sequential 12-Step Restore Flow:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 text-xs font-mono">
                {restoreFlowSteps.map((st, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg border border-slate-800 bg-slate-950 text-slate-300 flex items-center gap-2"
                  >
                    <ArrowRight className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                    <span className="truncate">{st}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Crash Recovery Invariant */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-sans text-slate-300">
              <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-2">
                <div className="font-mono font-bold text-rose-400 flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4 text-rose-400" />
                  <span>Crash Protocol</span>
                </div>
                <p>
                  Upon crash or interrupted state, the platform stops execution, preserves the failure record & audit log, locks the pre-operation snapshot, marks state FAILED, and offers instant one-click rollback.
                </p>
              </div>

              <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-2">
                <div className="font-mono font-bold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>Isolation Boundary</span>
                </div>
                <p>
                  Only the selected asset and its strictly required dependencies are affected during restore. Surrounding modules, databases, and platform foundations remain completely unaffected.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 6: PERMANENT ASSET & VISIBILITY RULES + 14 REGISTRIES */}
      {(activeTab === 'overview' || activeTab === 'security-invariants') && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-purple-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-purple-400" />
                <h3 className="text-base font-bold text-slate-100 uppercase tracking-wider font-mono">
                  PERMANENT ASSET SAFEGUARDS & 14 REGISTRIES INTEGRATION
                </h3>
              </div>
              <span className="rounded bg-purple-950 px-2.5 py-1 text-xs font-mono font-bold text-purple-300 border border-purple-800/40">
                STRICT CODES
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-red-400 uppercase">
                  <Lock className="h-4 w-4 text-red-400" />
                  <span>1. Permanent Asset Protection</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Permanent assets shall retain their permanent identity. Delete, Remove, and Rename are strictly forbidden. "Independent" never means "removable."
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-400 uppercase">
                  <Eye className="h-4 w-4 text-cyan-400" />
                  <span>2. Visibility Decoupling</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Lifecycle is independent from visibility. Assets can be INSTALLED+HIDDEN, INSTALLED+VISIBLE, etc. CVE module controls visibility. GVR-004 never exposes hidden assets.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-purple-400 uppercase">
                  <Sparkles className="h-4 w-4 text-purple-400" />
                  <span>3. AI Validation Support</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Assists with code inspection, security analysis, duplicate detection, dependency checks, architecture validation, and recovery verification without bypassing authorization.
                </p>
              </div>
            </div>

            {/* 14 Core Registries Integration */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
                14 Integrated Registries Mesh:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-xs font-mono">
                {integratedRegistries.map((reg, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded bg-slate-950 border border-slate-800 text-center text-slate-300 truncate"
                  >
                    {reg}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 7: INTERACTIVE LIFECYCLE WORKBENCH */}
      {(activeTab === 'interactive-workbench' || activeTab === 'overview') && (
        <div className="rounded-2xl border border-emerald-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Terminal className="h-5 w-5 text-emerald-400" />
                <span>GVR-004 INTERACTIVE LIFECYCLE WORKBENCH</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Execute standardized lifecycle operations across any registered asset under strict 12-step snapshot protection.
              </p>
            </div>

            <button
              onClick={handleRunWorkbenchOperation}
              disabled={isProcessing}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-xs font-mono font-bold text-slate-950 shadow transition-all cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{isProcessing ? 'Executing 12-Step Pipeline...' : `Execute ${selectedOperation}`}</span>
            </button>
          </div>

          {/* Workbench Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
            <div className="space-y-1">
              <label className="text-slate-400 block">Select Target Registered Asset:</label>
              <select
                value={selectedAssetForWorkbench}
                onChange={(e) => setSelectedAssetForWorkbench(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
              >
                <option value="CMD-001">CMD-001 (Micro-Kernel Architecture Engine)</option>
                <option value="CMD-004">CMD-004 (Core Service Manager Architecture)</option>
                <option value="CMD-012">CMD-012 (Backup & Recovery Architecture)</option>
                <option value="GVR-001">GVR-001 (Visibility & Access Policy Engine)</option>
                <option value="GVR-002">GVR-002 (Developer Mode Policy Engine)</option>
                <option value="GVR-003">GVR-003 (Enterprise Emergency Recovery Mode)</option>
                <option value="GVR-004">GVR-004 (Enterprise Lifecycle & Asset Policy)</option>
                <option value="PBF-001">PBF-001 (Enterprise Launcher Desktop Shell)</option>
                <option value="MOD-001">MOD-001 (INSTALL Manager Interface)</option>
                <option value="MOD-002">MOD-002 (CVE Control Center Interface)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-slate-400 block">Select Lifecycle Operation:</label>
              <select
                value={selectedOperation}
                onChange={(e) => setSelectedOperation(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
              >
                <option value="UPDATE">UPDATE (Minor/Patch Increment + Verification)</option>
                <option value="UPGRADE">UPGRADE (Version Progression + Backward Compat)</option>
                <option value="VERIFY">VERIFY (11-Point Health & Integrity Audit)</option>
                <option value="BACKUP">BACKUP (Isolated Point-in-Time State Snapshot)</option>
                <option value="RESTORE">RESTORE (12-Step Verified Rollback)</option>
                <option value="EXPORT">EXPORT (Sanitized Portable Package Creation)</option>
                <option value="REPLACE">REPLACE (Authorized Hot-Swap + Old Retention)</option>
              </select>
            </div>
          </div>

          {/* Workbench Output & Terminal */}
          <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 font-mono text-xs space-y-2">
            <div className="text-slate-500 pb-1 border-b border-slate-900 flex items-center justify-between">
              <span>LIFECYCLE EXECUTION AUDIT STREAM (/dev/m2_lifecycle_audit)</span>
              <span className="text-[10px] text-emerald-400">STREAM ENFORCED</span>
            </div>

            {workbenchOutput && (
              <div className="p-2.5 rounded bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 font-bold">
                {workbenchOutput}
              </div>
            )}

            <div className="space-y-1 max-h-48 overflow-y-auto">
              {workbenchLogs.map((log, i) => (
                <div key={i} className="text-slate-300 leading-tight">
                  {log.includes('GVR-004') ? (
                    <span className="text-emerald-400 font-bold">{log}</span>
                  ) : log.includes('SUCCESS') ? (
                    <span className="text-emerald-400 font-bold">{log}</span>
                  ) : log.includes('SAFETY') ? (
                    <span className="text-amber-400 font-semibold">{log}</span>
                  ) : (
                    log
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
