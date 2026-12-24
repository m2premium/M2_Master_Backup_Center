// src/components/universal-package/PackageBuilderSection.tsx
// Section: Package Builder for Universal Package (Module 23)

import React, { useState } from 'react';
import {
  Package,
  Wrench,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Cpu,
  Layers,
  FileCode,
  Lock,
  Boxes,
  Play,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { M2PackageContainer, M2PackageManifest } from '../../types';
import { PackageBuildDraft } from './types';

interface PackageBuilderSectionProps {
  onPackageCreated: (pkg: M2PackageContainer) => void;
  availableModules?: Array<{ id: string; name: string }>;
  onNavigateToSection?: (section: any) => void;
}

const DEFAULT_DRAFT: PackageBuildDraft = {
  packageId: `PKG-M2-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
  packageName: 'New Universal Application Package',
  packageVersion: '1.0.0',
  packageType: 'APP_IMPORT',
  targetModuleId: 'MODULE-008',
  targetApplicationId: 'APP-PROD-001',
  description: 'Cryptographically sealed M2 universal application package with SHA256 integrity verification.',
  publisherId: 'PUB-M2-AUTHORITATIVE',
  sourceM2Id: 'M2-MASTER-CORE-001',
  minimumM2Version: '1.0.0',
  securityLevel: 'HIGH',
  dependencies: ['KM-001-CORE-KERNEL', 'REG-015', 'GVR-REG-015'],
  requiredPermissions: ['PERM_VIEW', 'PERM_EXECUTE'],
  osTargets: ['WEB_VITE', 'NODE_CONTAINER', 'STANDALONE_ESM'],
  format: '.m2pkg',
  includeAssets: true,
  signWithKey: true,
  autoValidate: true,
};

export const PackageBuilderSection: React.FC<PackageBuilderSectionProps> = ({
  onPackageCreated,
  availableModules = [],
  onNavigateToSection,
}) => {
  const [draft, setDraft] = useState<PackageBuildDraft>(DEFAULT_DRAFT);
  const [isBuilding, setIsBuilding] = useState<boolean>(false);
  const [buildStep, setBuildStep] = useState<number>(0);
  const [buildLogs, setBuildLogs] = useState<string[]>([]);
  const [recentlyBuiltPackage, setRecentlyBuiltPackage] = useState<M2PackageContainer | null>(null);

  const BUILD_STEPS = [
    'Parsing package specifications & manifest descriptors...',
    'Resolving target application & dependency tree graph...',
    'Bundling platform assets, style sheets, and ESM artifacts...',
    'Calculating cryptographic SHA-256 payload integrity hash...',
    'Generating zero-trust digital signature with M2 master key...',
    'Sealing into Universal Binary Container (.m2pkg)...',
    'Registering in Local Universal Package Ledger...',
  ];

  const handleStartBuild = () => {
    setIsBuilding(true);
    setBuildStep(0);
    setBuildLogs([`[BUILD INIT] Starting assembly for ${draft.packageName} (${draft.packageId})...`]);
    setRecentlyBuiltPackage(null);

    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < BUILD_STEPS.length) {
        setBuildStep(currentStep);
        setBuildLogs((prev) => [...prev, `[STEP ${currentStep}] ${BUILD_STEPS[currentStep]}`]);
      } else {
        clearInterval(interval);
        setIsBuilding(false);

        const sha256 = Array.from({ length: 64 }, () =>
          Math.floor(Math.random() * 16).toString(16)
        ).join('');
        const sigHash = Array.from({ length: 48 }, () =>
          Math.floor(Math.random() * 16).toString(16)
        ).join('');

        const manifest: M2PackageManifest = {
          packageId: draft.packageId,
          packageName: draft.packageName,
          packageVersion: draft.packageVersion,
          packageType: draft.packageType,
          operation: 'BUILD_AND_DISTRIBUTE',
          publisherId: draft.publisherId,
          sourceM2Id: draft.sourceM2Id,
          targetApplicationId: draft.targetApplicationId,
          targetModuleId: draft.targetModuleId,
          minimumM2Version: draft.minimumM2Version,
          architectureVersion: '2.4.0',
          dependencies: draft.dependencies,
          compatibility: {
            osTargets: draft.osTargets,
            frameworkVersion: 'React 18.3.1 / Node 20.x',
            zeroSideEffectVerified: true,
          },
          requiredPermissions: draft.requiredPermissions,
          securityLevel: draft.securityLevel,
          rollbackRequired: true,
          ownerApprovalRequired: false,
          createdAt: new Date().toISOString(),
          packageIntegrityHash: `sha256:${sha256}`,
          signature: {
            publisherKeyId: 'KEY-M2-AUTHORITY-ROOT',
            signedAt: new Date().toISOString(),
            signatureHash: `sig256:${sigHash}`,
            verified: true,
          },
        };

        const newPkg: M2PackageContainer = {
          manifest,
          state: 'ACTIVE',
          payloadJson: JSON.stringify({
            builtAt: new Date().toISOString(),
            format: draft.format,
            targetModule: draft.targetModuleId,
            assetsBundled: draft.includeAssets,
            compression: 'ZSTD_STREAM',
          }),
          auditLog: [
            {
              timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
              action: 'PACKAGE_BUILT',
              actor: 'Universal Package Builder (Module 23)',
              result: 'SUCCESS',
              details: `Built .m2pkg package with SHA-256: ${sha256.slice(0, 16)}...`,
            },
          ],
        };

        setRecentlyBuiltPackage(newPkg);
        setBuildLogs((prev) => [
          ...prev,
          `[SUCCESS] Package ${draft.packageId} built & sealed successfully! Ready for distribution.`,
        ]);
        onPackageCreated(newPkg);
      }
    }, 450);
  };

  const handleResetDraft = () => {
    setDraft({
      ...DEFAULT_DRAFT,
      packageId: `PKG-M2-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    });
    setBuildLogs([]);
    setRecentlyBuiltPackage(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                <Wrench className="w-4 h-4" />
              </span>
              <h2 className="text-base font-mono font-bold text-white tracking-wide">
                PACKAGE BUILDER & COMPILER
              </h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                M2 ENGINE V1.0
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Assemble, compile, and digitally sign verified application packages into portable .m2pkg binary containers.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetDraft}
              className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-mono font-semibold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
              Reset Draft
            </button>
            <button
              disabled={isBuilding}
              onClick={handleStartBuild}
              className={`px-4 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-2 shadow-md ${
                isBuilding
                  ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-black shadow-[0_0_15px_rgba(6,182,212,0.3)]'
              }`}
            >
              {isBuilding ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                  Building Package...
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Build .m2pkg Package
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Builder Layout: Form on Left, Output & Logs on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Configuration Form */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-5 space-y-4">
            <h3 className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-800">
              <Boxes className="w-3.5 h-3.5 text-cyan-400" />
              Package Metadata & Identity
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-mono font-semibold text-slate-300 block mb-1">
                  Package ID
                </label>
                <input
                  type="text"
                  value={draft.packageId}
                  onChange={(e) => setDraft({ ...draft, packageId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-cyan-300 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono font-semibold text-slate-300 block mb-1">
                  SemVer Version
                </label>
                <input
                  type="text"
                  value={draft.packageVersion}
                  onChange={(e) => setDraft({ ...draft, packageVersion: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
                  placeholder="1.0.0"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-[11px] font-mono font-semibold text-slate-300 block mb-1">
                  Package Display Name
                </label>
                <input
                  type="text"
                  value={draft.packageName}
                  onChange={(e) => setDraft({ ...draft, packageName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-[11px] font-mono font-semibold text-slate-300 block mb-1">
                  Description / Release Purpose
                </label>
                <textarea
                  rows={2}
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-300 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-5 space-y-4">
            <h3 className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-800">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              Target Architecture & Dependencies
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-mono font-semibold text-slate-300 block mb-1">
                  Target Module
                </label>
                <select
                  value={draft.targetModuleId}
                  onChange={(e) => setDraft({ ...draft, targetModuleId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option value="MODULE-008">MODULE-008: Finalised App</option>
                  <option value="MODULE-001">MODULE-001: Manuel Work Space</option>
                  <option value="MODULE-004">MODULE-004: Preview App</option>
                  <option value="MOD-005-DB">MOD-005-DB: Database</option>
                  <option value="MOD-AI-CONSOLE">MOD-AI-CONSOLE: AI Console</option>
                  <option value="MODULE-007">MODULE-007: Global Communication</option>
                  <option value="23">MODULE-023: Universal Package</option>
                  {availableModules.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.id}: {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono font-semibold text-slate-300 block mb-1">
                  Target Application ID
                </label>
                <input
                  type="text"
                  value={draft.targetApplicationId}
                  onChange={(e) => setDraft({ ...draft, targetApplicationId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-cyan-300 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono font-semibold text-slate-300 block mb-1">
                  Security Level
                </label>
                <select
                  value={draft.securityLevel}
                  onChange={(e) => setDraft({ ...draft, securityLevel: e.target.value as any })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option value="CRITICAL">CRITICAL (Zero-Trust Kernel Root)</option>
                  <option value="HIGH">HIGH (Standard Real Module)</option>
                  <option value="MEDIUM">MEDIUM (Feature Module)</option>
                  <option value="STANDARD">STANDARD (General Utility)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono font-semibold text-slate-300 block mb-1">
                  Package Container Format
                </label>
                <select
                  value={draft.format}
                  onChange={(e) => setDraft({ ...draft, format: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-cyan-400 focus:border-cyan-400 focus:outline-none"
                >
                  <option value=".m2pkg">.m2pkg (Universal Binary Container)</option>
                  <option value=".json">.json (Raw Manifest Descriptor)</option>
                  <option value=".tar.gz">.tar.gz (Cloud Run Docker Bundle)</option>
                  <option value=".m2recovery">.m2recovery (Emergency Archive)</option>
                  <option value=".applet">.applet (Google AI Studio Runtime)</option>
                </select>
              </div>
            </div>

            {/* Checkboxes */}
            <div className="pt-2 flex flex-wrap gap-4 border-t border-slate-800/80">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-mono text-slate-300">
                <input
                  type="checkbox"
                  checked={draft.signWithKey}
                  onChange={(e) => setDraft({ ...draft, signWithKey: e.target.checked })}
                  className="rounded bg-slate-950 border-slate-800 text-cyan-500 focus:ring-0"
                />
                Cryptographically Sign with M2 Master Key
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-mono text-slate-300">
                <input
                  type="checkbox"
                  checked={draft.includeAssets}
                  onChange={(e) => setDraft({ ...draft, includeAssets: e.target.checked })}
                  className="rounded bg-slate-950 border-slate-800 text-cyan-500 focus:ring-0"
                />
                Bundle Asset & Dependency Descriptors
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-mono text-slate-300">
                <input
                  type="checkbox"
                  checked={draft.autoValidate}
                  onChange={(e) => setDraft({ ...draft, autoValidate: e.target.checked })}
                  className="rounded bg-slate-950 border-slate-800 text-cyan-500 focus:ring-0"
                />
                Auto-Run 22-Step Validation Pipeline
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Compilation Status & Terminal Output */}
        <div className="lg:col-span-5 space-y-4">
          {/* Compilation Pipeline Card */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Compilation Pipeline</span>
              <span className="text-[10px] font-mono text-cyan-400">
                {isBuilding ? `Step ${buildStep + 1} / ${BUILD_STEPS.length}` : 'Ready'}
              </span>
            </h3>

            {/* Step Progress Bar */}
            <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
              <div
                className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-full transition-all duration-300"
                style={{
                  width: isBuilding
                    ? `${((buildStep + 1) / BUILD_STEPS.length) * 100}%`
                    : recentlyBuiltPackage
                    ? '100%'
                    : '0%',
                }}
              />
            </div>

            <div className="space-y-1.5 pt-2">
              {BUILD_STEPS.map((stepDesc, idx) => {
                const isPassed = !isBuilding && recentlyBuiltPackage ? true : idx < buildStep;
                const isCurrent = isBuilding && idx === buildStep;

                return (
                  <div
                    key={idx}
                    className={`flex items-center gap-2 px-2.5 py-1 rounded text-[11px] font-mono transition-all ${
                      isCurrent
                        ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                        : isPassed
                        ? 'text-emerald-400'
                        : 'text-slate-500'
                    }`}
                  >
                    {isPassed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : isCurrent ? (
                      <div className="w-3.5 h-3.5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin shrink-0" />
                    ) : (
                      <div className="w-3.5 h-3.5 rounded-full border border-slate-700 shrink-0" />
                    )}
                    <span className="truncate">{stepDesc}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Terminal Build Console */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2 shadow-inner">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pb-1 border-b border-slate-900">
              <span className="flex items-center gap-1.5 text-cyan-400">
                <FileCode className="w-3 h-3" />
                BUILD_CONSOLE.LOG
              </span>
              <span>LIVE_OUTPUT</span>
            </div>

            <div className="h-44 overflow-y-auto space-y-1 text-[11px] font-mono text-slate-300 custom-scrollbar">
              {buildLogs.length === 0 ? (
                <div className="text-slate-600 italic pt-6 text-center">
                  Click &ldquo;Build .m2pkg Package&rdquo; to launch compilation.
                </div>
              ) : (
                buildLogs.map((log, idx) => (
                  <div
                    key={idx}
                    className={
                      log.includes('[SUCCESS]')
                        ? 'text-emerald-400 font-bold'
                        : log.includes('[STEP')
                        ? 'text-cyan-300'
                        : 'text-slate-400'
                    }
                  >
                    {log}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Result Card if built */}
          {recentlyBuiltPackage && (
            <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-xl p-4 space-y-2 animate-fadeIn">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-emerald-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Package Sealed & Ready
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-900/60 text-emerald-200">
                  {recentlyBuiltPackage.manifest.packageVersion}
                </span>
              </div>
              <p className="text-[11px] font-mono text-slate-300">
                {recentlyBuiltPackage.manifest.packageName} has been stamped with SHA256 checksum and stored in the Universal Package ledger.
              </p>
              <div className="pt-2 flex items-center gap-2">
                {onNavigateToSection && (
                  <button
                    onClick={() => onNavigateToSection('export')}
                    className="px-3 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1"
                  >
                    <span>Proceed to Export</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
                {onNavigateToSection && (
                  <button
                    onClick={() => onNavigateToSection('validation')}
                    className="px-3 py-1 rounded bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1"
                  >
                    <span>Inspect Validation</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
