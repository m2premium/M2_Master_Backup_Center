// src/components/universal-package/UniversalPackageModuleMainView.tsx
// Universal Package - FIRST-CLASS REAL M2 MODULE V1.0
// ID: 23 | Name: Universal Package
// Purpose: Create, validate, manage, export and distribute application packages.

import React, { useState } from 'react';
import {
  Package,
  Wrench,
  Layers,
  ShieldCheck,
  Tag,
  FileText,
  Download,
  History,
  Share2,
  ArrowLeft,
  Boxes,
  Zap,
  CheckCircle2,
  Terminal,
  Activity,
  Cpu,
  Lock,
  ChevronRight,
  HardDrive,
  Search,
} from 'lucide-react';
import {
  M2ParentIdentity,
  M2ChildApplication,
  M2PackageContainer,
  M2CommunicationMessage,
  M2UpdateNegotiationProposal,
  M2PackageAuditRecord,
} from '../../types';
import { UniversalPackageSectionId, PackageFunctionItem } from './types';
import { PackageBuilderSection } from './PackageBuilderSection';
import { PackageFormatsSection } from './PackageFormatsSection';
import { PackageValidationSection } from './PackageValidationSection';
import { PackageVersioningSection } from './PackageVersioningSection';
import { PackageMetadataSection } from './PackageMetadataSection';
import { ExportSection } from './ExportSection';
import { PackageHistorySection } from './PackageHistorySection';
import { DistributionSection } from './DistributionSection';
import { M2ModuleHeroCard } from '../common/M2ModuleHeroCard';

interface UniversalPackageModuleMainViewProps {
  onNavigateToTab?: (tab: string) => void;
  onNavigateToDashboard?: () => void;
  parentIdentity?: M2ParentIdentity;
  childrenApps?: M2ChildApplication[];
  packages?: M2PackageContainer[];
  messages?: M2CommunicationMessage[];
  updateProposals?: M2UpdateNegotiationProposal[];
  packageAudits?: M2PackageAuditRecord[];
  onRegisterChild?: (app: Partial<M2ChildApplication>) => void;
  onUpdateChildStatus?: (
    childId: string,
    registrationStatus: M2ChildApplication['registrationStatus'],
    trustStatus?: M2ChildApplication['trustStatus']
  ) => void;
  onImportPackage?: (pkg: M2PackageContainer) => void;
  onExportPackage?: (manifest: any) => void;
  onUpdateProposalDecision?: (
    proposalId: string,
    decision: 'ACCEPTED' | 'REJECTED' | 'DEFERRED'
  ) => void;
  onRollbackPackage?: (packageId: string) => void;
}

export const UniversalPackageModuleMainView: React.FC<UniversalPackageModuleMainViewProps> = ({
  onNavigateToTab,
  onNavigateToDashboard,
  parentIdentity,
  childrenApps = [],
  packages: initialPackages = [],
  messages = [],
  updateProposals = [],
  packageAudits = [],
  onRegisterChild,
  onUpdateChildStatus,
  onImportPackage,
  onExportPackage,
  onUpdateProposalDecision,
  onRollbackPackage,
}) => {
  const [activeSection, setActiveSection] = useState<UniversalPackageSectionId>('builder');
  const [packagesList, setPackagesList] = useState<M2PackageContainer[]>(initialPackages);
  const [quickSearch, setQuickSearch] = useState<string>('');

  const handleReturnToMaster = () => {
    if (onNavigateToDashboard) {
      onNavigateToDashboard();
    } else if (onNavigateToTab) {
      onNavigateToTab('dashboard');
    }
  };

  const handlePackageCreated = (newPkg: M2PackageContainer) => {
    setPackagesList((prev) => [newPkg, ...prev]);
    if (onImportPackage) {
      onImportPackage(newPkg);
    }
  };

  // 8 Sections Navigation List
  const SECTIONS: Array<{
    id: UniversalPackageSectionId;
    label: string;
    icon: React.ReactNode;
    badge?: string;
    description: string;
  }> = [
    {
      id: 'builder',
      label: 'Package Builder',
      icon: <Wrench className="w-4 h-4" />,
      badge: 'CREATE',
      description: 'Assemble and compile verified .m2pkg application packages',
    },
    {
      id: 'formats',
      label: 'Package Formats',
      icon: <Layers className="w-4 h-4" />,
      badge: '5 FORMATS',
      description: 'Inspect .m2pkg, JSON, Tarball, Recovery, and Applet specs',
    },
    {
      id: 'validation',
      label: 'Package Validation',
      icon: <ShieldCheck className="w-4 h-4" />,
      badge: '22 STEPS',
      description: 'Run SHA-256, Ed25519 signature & zero-trust checks',
    },
    {
      id: 'versioning',
      label: 'Package Versioning',
      icon: <Tag className="w-4 h-4" />,
      badge: 'SEMVER',
      description: 'Manage SemVer 2.0.0 major, minor, and patch bumps',
    },
    {
      id: 'metadata',
      label: 'Package Metadata',
      icon: <FileText className="w-4 h-4" />,
      badge: 'MANIFEST',
      description: 'Inspect manifests, cryptographic keys, and raw JSON',
    },
    {
      id: 'export',
      label: 'Export',
      icon: <Download className="w-4 h-4" />,
      badge: 'DOWNLOAD',
      description: 'Export .m2pkg, JSON, ZIP bundles, and base64 payloads',
    },
    {
      id: 'history',
      label: 'Package History',
      icon: <History className="w-4 h-4" />,
      badge: 'AUDIT',
      description: 'Immutable ledger of builds, verifications, and rollbacks',
    },
    {
      id: 'distribution',
      label: 'Distribution',
      icon: <Share2 className="w-4 h-4" />,
      badge: '2-WAY SYNC',
      description: 'Parent-Child update proposals and release channels',
    },
  ];

  // Function List for Module 23
  const FUNCTION_LIST: PackageFunctionItem[] = [
    { id: 'FN-01', name: 'buildPackage()', category: 'Compilation', section: 'builder', description: 'Assemble manifest and package application into .m2pkg container', isExecutable: true },
    { id: 'FN-02', name: 'compileM2Pkg()', category: 'Compilation', section: 'builder', description: 'Compile ESM source code and bundle assets with Zstandard stream', isExecutable: true },
    { id: 'FN-03', name: 'inspectFormat()', category: 'Specifications', section: 'formats', description: 'Inspect byte structure, magic headers, and compression algorithms', isExecutable: true },
    { id: 'FN-04', name: 'convertFormat()', category: 'Conversion', section: 'formats', description: 'Convert between .m2pkg binary container and JSON manifest', isExecutable: true },
    { id: 'FN-05', name: 'run22StepPipeline()', category: 'Integrity', section: 'validation', description: 'Execute comprehensive 22-step zero-trust verification pipeline', isExecutable: true },
    { id: 'FN-06', name: 'verifySha256Checksum()', category: 'Integrity', section: 'validation', description: 'Verify cryptographic hash against authoritative tamper-proof seal', isExecutable: true },
    { id: 'FN-07', name: 'bumpMajor() / bumpMinor()', category: 'Governance', section: 'versioning', description: 'Increment SemVer 2.0.0 with breaking change checks and migration notes', isExecutable: true },
    { id: 'FN-08', name: 'inspectManifest()', category: 'Metadata', section: 'metadata', description: 'Inspect cryptographic manifest declarations and publisher signature', isExecutable: true },
    { id: 'FN-09', name: 'exportM2Pkg()', category: 'Distribution', section: 'export', description: 'Download signed .m2pkg package to client disk', isExecutable: true },
    { id: 'FN-10', name: 'fetchAuditLedger()', category: 'History', section: 'history', description: 'Query immutable event log for builds, validations, and releases', isExecutable: true },
    { id: 'FN-11', name: 'broadcastUpdateProposal()', category: 'Distribution', section: 'distribution', description: 'Negotiate bidirectional update proposal with child instances', isExecutable: true },
  ];

  return (
    <div className="w-full flex-1 min-h-0 bg-slate-950 text-slate-100 flex flex-col pb-2">
      {/* ============================================================ */}
      {/* 1. MINIMAL 3-ITEM MODULE HERO CARD: MODULE NAME | NAV BUTTONS | SUMMARY */}
      {/* ============================================================ */}
      <div className="px-4 sm:px-6 pt-4 pb-0 max-w-7xl mx-auto w-full">
        <M2ModuleHeroCard
          moduleName="Universal Package"
          summary="Create, validate, manage, export and distribute application packages."
          onBack={handleReturnToMaster}
          backLabel="Dashboard"
          navigationButtons={
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setActiveSection('builder')}
                className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-cyan-600/30 transition-all cursor-pointer active:scale-95"
              >
                <Package className="w-3.5 h-3.5" />
                <span>Package Builder</span>
              </button>

              <button
                onClick={() => setActiveSection('validation')}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>22-Step Pipeline</span>
              </button>
            </div>
          }
        />
      </div>

      {/* Quick Metrics Bar (Below Hero Card) */}
      <div className="bg-slate-900/60 border-b border-slate-800 px-4 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800 text-left">
              <span className="text-[10px] font-mono text-slate-500 uppercase block">Sealed Packages</span>
              <span className="text-sm font-mono font-bold text-cyan-400">{packagesList.length}</span>
            </div>

            <div className="bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800 text-left">
              <span className="text-[10px] font-mono text-slate-500 uppercase block">Validation Pass</span>
              <span className="text-sm font-mono font-bold text-emerald-400">100%</span>
            </div>

            <div className="bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800 text-left">
              <span className="text-[10px] font-mono text-slate-500 uppercase block">Child Nodes</span>
              <span className="text-sm font-mono font-bold text-indigo-400">{childrenApps.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sections Tab Navigation Bar */}
      <nav className="bg-slate-900/60 border-b border-slate-800 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto py-2.5 custom-scrollbar">
          {SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => setActiveSection(sec.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.15)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                {sec.icon}
                <span>{sec.label}</span>
                {sec.badge && (
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${
                      isActive
                        ? 'bg-cyan-400 text-slate-950 font-black'
                        : 'bg-slate-950 text-slate-400 border border-slate-800'
                    }`}
                  >
                    {sec.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Render Selected Section */}
        {activeSection === 'builder' && (
          <PackageBuilderSection
            onPackageCreated={handlePackageCreated}
            onNavigateToSection={(s) => setActiveSection(s)}
          />
        )}

        {activeSection === 'formats' && <PackageFormatsSection />}

        {activeSection === 'validation' && (
          <PackageValidationSection packages={packagesList} />
        )}

        {activeSection === 'versioning' && (
          <PackageVersioningSection packages={packagesList} />
        )}

        {activeSection === 'metadata' && (
          <PackageMetadataSection packages={packagesList} />
        )}

        {activeSection === 'export' && (
          <ExportSection packages={packagesList} onExportPackage={onExportPackage} />
        )}

        {activeSection === 'history' && (
          <PackageHistorySection
            packages={packagesList}
            packageAudits={packageAudits}
            onRollbackPackage={onRollbackPackage}
          />
        )}

        {activeSection === 'distribution' && (
          <DistributionSection
            packages={packagesList}
            childrenApps={childrenApps}
            updateProposals={updateProposals}
            parentIdentity={parentIdentity}
            onUpdateProposalDecision={onUpdateProposalDecision}
            onRegisterChild={onRegisterChild}
          />
        )}

        {/* Function List for Universal Package */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div className="space-y-0.5">
              <h3 className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                Universal Package Function List (Module 23 Operations)
              </h3>
              <p className="text-[11px] font-mono text-slate-400">
                Authoritative API functions registered for Universal Package. Click any function to jump to its operational view.
              </p>
            </div>

            <div className="text-[10px] font-mono text-slate-500">
              {FUNCTION_LIST.length} EXECUTABLE FUNCTIONS REGISTERED
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {FUNCTION_LIST.map((fn) => (
              <button
                key={fn.id}
                onClick={() => setActiveSection(fn.section)}
                className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 hover:border-cyan-500/40 text-left transition-all cursor-pointer group space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-cyan-400 group-hover:text-cyan-300">
                    {fn.name}
                  </span>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                    {fn.category}
                  </span>
                </div>
                <p className="text-[10px] font-mono text-slate-400 line-clamp-2">
                  {fn.description}
                </p>
                <div className="flex items-center gap-1 text-[10px] font-mono text-cyan-400/80 pt-1">
                  <span>Open {fn.section}</span>
                  <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
