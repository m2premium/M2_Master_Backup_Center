// src/components/universal-package/PackageVersioningSection.tsx
// Section: Package Versioning for Universal Package (Module 23)

import React, { useState } from 'react';
import {
  Tag,
  GitBranch,
  ArrowUpCircle,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Layers,
  Sparkles,
  RotateCcw,
  Check,
  History,
} from 'lucide-react';
import { M2PackageContainer } from '../../types';

interface PackageVersioningSectionProps {
  packages: M2PackageContainer[];
  onPackageVersionBumped?: (packageId: string, newVersion: string, notes: string) => void;
}

export const PackageVersioningSection: React.FC<PackageVersioningSectionProps> = ({
  packages,
  onPackageVersionBumped,
}) => {
  const [selectedPkgId, setSelectedPkgId] = useState<string>(
    packages[0]?.manifest.packageId || ''
  );
  const selectedPkg = packages.find((p) => p.manifest.packageId === selectedPkgId) || packages[0];

  const [currentVersion, setCurrentVersion] = useState<string>(
    selectedPkg?.manifest.packageVersion || '1.0.0'
  );
  const [releaseNotes, setReleaseNotes] = useState<string>('Routine maintenance and feature upgrades.');
  const [isBreakingChange, setIsBreakingChange] = useState<boolean>(false);
  const [bumpSuccessMsg, setBumpSuccessMsg] = useState<string | null>(null);

  // Parse SemVer
  const parseSemVer = (ver: string) => {
    const clean = ver.replace(/[^0-9.]/g, '');
    const parts = clean.split('.').map((p) => parseInt(p, 10) || 0);
    return {
      major: parts[0] || 1,
      minor: parts[1] || 0,
      patch: parts[2] || 0,
    };
  };

  const semver = parseSemVer(selectedPkg?.manifest.packageVersion || currentVersion);

  const majorBump = `${semver.major + 1}.0.0`;
  const minorBump = `${semver.major}.${semver.minor + 1}.0`;
  const patchBump = `${semver.major}.${semver.minor}.${semver.patch + 1}`;

  const handleApplyBump = (targetVer: string, type: 'MAJOR' | 'MINOR' | 'PATCH') => {
    if (!selectedPkg) return;
    if (onPackageVersionBumped) {
      onPackageVersionBumped(selectedPkg.manifest.packageId, targetVer, releaseNotes);
    }
    setCurrentVersion(targetVer);
    setBumpSuccessMsg(
      `Package ${selectedPkg.manifest.packageId} version successfully bumped to v${targetVer} (${type}).`
    );
    setTimeout(() => setBumpSuccessMsg(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40">
                <Tag className="w-4 h-4" />
              </span>
              <h2 className="text-base font-mono font-bold text-white tracking-wide">
                PACKAGE VERSIONING & SEMVER 2.0.0 MANAGER
              </h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/30">
                SEMVER GOVERNANCE
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Manage semantic version increments, breaking change compliance, deprecation warnings, and migration paths.
            </p>
          </div>
        </div>
      </div>

      {/* Target Package Selector */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label className="text-xs font-mono font-bold text-slate-300 shrink-0">
            Target Package:
          </label>
          <select
            value={selectedPkg?.manifest.packageId || ''}
            onChange={(e) => {
              setSelectedPkgId(e.target.value);
              const found = packages.find((p) => p.manifest.packageId === e.target.value);
              if (found) setCurrentVersion(found.manifest.packageVersion);
            }}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-amber-300 focus:border-amber-400 focus:outline-none"
          >
            {packages.map((pkg) => (
              <option key={pkg.manifest.packageId} value={pkg.manifest.packageId}>
                {pkg.manifest.packageId} - {pkg.manifest.packageName} (Current: v{pkg.manifest.packageVersion})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-400">Current Release:</span>
          <span className="px-2.5 py-1 rounded bg-slate-950 text-amber-300 font-mono font-black text-xs border border-slate-800">
            v{selectedPkg?.manifest.packageVersion || currentVersion}
          </span>
        </div>
      </div>

      {bumpSuccessMsg && (
        <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs font-mono text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{bumpSuccessMsg}</span>
        </div>
      )}

      {/* Version Increment Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Patch Bump */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-500/30">
                PATCH INCREMENT
              </span>
              <span className="text-xs font-mono text-slate-400">Backward-compatible bug fixes</span>
            </div>
            <h3 className="text-xl font-mono font-black text-white">
              v{patchBump}
            </h3>
            <p className="text-xs font-mono text-slate-400">
              Recommended for bug fixes, performance optimizations, internal refactoring, and security patches.
            </p>
          </div>

          <button
            onClick={() => handleApplyBump(patchBump, 'PATCH')}
            className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <ArrowUpCircle className="w-3.5 h-3.5" />
            Bump to v{patchBump}
          </button>
        </div>

        {/* Minor Bump */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                MINOR INCREMENT
              </span>
              <span className="text-xs font-mono text-slate-400">New features (compatible)</span>
            </div>
            <h3 className="text-xl font-mono font-black text-white">
              v{minorBump}
            </h3>
            <p className="text-xs font-mono text-slate-400">
              Recommended for new backward-compatible features, added API endpoints, or enhanced module capabilities.
            </p>
          </div>

          <button
            onClick={() => handleApplyBump(minorBump, 'MINOR')}
            className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <ArrowUpCircle className="w-3.5 h-3.5" />
            Bump to v{minorBump}
          </button>
        </div>

        {/* Major Bump */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-500/30">
                MAJOR INCREMENT
              </span>
              <span className="text-xs font-mono text-rose-400">Breaking changes</span>
            </div>
            <h3 className="text-xl font-mono font-black text-white">
              v{majorBump}
            </h3>
            <p className="text-xs font-mono text-slate-400">
              Mandatory when incompatible API changes, schema alterations, or removed dependencies are introduced.
            </p>
          </div>

          <button
            onClick={() => handleApplyBump(majorBump, 'MAJOR')}
            className="w-full py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Bump to v{majorBump}
          </button>
        </div>
      </div>

      {/* Release Notes Authoring */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-3">
        <h4 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <History className="w-4 h-4 text-amber-400" />
          Changelog & Release Notes for Target Version
        </h4>
        <textarea
          rows={3}
          value={releaseNotes}
          onChange={(e) => setReleaseNotes(e.target.value)}
          placeholder="Document key changes, migrations, or dependencies..."
          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs font-mono text-white focus:border-amber-400 focus:outline-none"
        />
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>Semantic version tags automatically link with M2 Package History and Parent–Child Sync.</span>
        </div>
      </div>
    </div>
  );
};
