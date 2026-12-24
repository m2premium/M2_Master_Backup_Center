import React, { useState } from 'react';
import {
  Download,
  Upload,
  Shield,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Package,
  Layers,
  FileCode,
  Sparkles,
  Zap,
  Lock,
  ArrowRight,
  Boxes,
} from 'lucide-react';
import { CveInstalledPackageRecord } from '../../types';
import { getCanonicalPkgFilename } from '../../services/m2UniversalPackageEngine';
import { M2PkgInfoTooltip } from '../common/M2PkgInfoTooltip';

interface CvePackageHubViewProps {
  installedPackages: CveInstalledPackageRecord[];
  onExportPackage: () => void;
  onImportPackage: () => void;
}

export const CvePackageHubView: React.FC<CvePackageHubViewProps> = ({
  installedPackages,
  onExportPackage,
  onImportPackage,
}) => {
  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-black font-mono uppercase tracking-widest bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded border border-blue-500/40">
              PACKAGE ARCHITECTURE
            </span>
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 font-mono">
              <CheckCircle2 className="h-3.5 w-3.5" />
              16-Step Verification Engine Active · Preserved in Advanced & System
            </span>
          </div>
          <h2 className="text-xl font-black text-white">CVE Package & Distribution Hub</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Import, export, and manage canonical .pkg packages and module bundles with multi-stage verification and automated snapshot sealing.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onImportPackage}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
          >
            <Upload className="h-4 w-4 text-cyan-400" />
            <span>Import Package</span>
          </button>

          <button
            onClick={onExportPackage}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(59,130,246,0.3)] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export Full Configuration</span>
          </button>
        </div>
      </div>

      {/* Installed Packages Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Boxes className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">
              Installed Packages ({installedPackages.length})
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">
            All Packages Certified & Verified
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {installedPackages.map((pkg) => (
            <div
              key={pkg.packageId}
              className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/60">
                      {pkg.packageId}
                    </span>
                    <span className="text-[10px] font-mono font-bold bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                      V{pkg.version}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white">{pkg.packageName}</h3>
                </div>

                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                  {pkg.certificationStatus}
                </span>
              </div>

              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80 font-mono text-[10px] text-slate-400 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span>Canonical Package:</span>
                  <M2PkgInfoTooltip
                    filename={getCanonicalPkgFilename(pkg.packageName, pkg.packageId)}
                    metadata={{
                      packageType: 'Visibility Package',
                      module: pkg.packageName,
                      version: `V${pkg.version}`,
                      createdFormatted: pkg.installationDate,
                      status: 'Verified',
                    }}
                  />
                </div>
                <div className="flex justify-between">
                  <span>Installed At:</span>
                  <span className="text-slate-300">{pkg.installationDate}</span>
                </div>
                <div className="flex justify-between">
                  <span>Import Mode:</span>
                  <span className="text-cyan-300">{pkg.importStatus}</span>
                </div>
                <div className="flex justify-between">
                  <span>Dependencies:</span>
                  <span className="text-slate-300">{pkg.dependencies?.join(', ') || 'None'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
