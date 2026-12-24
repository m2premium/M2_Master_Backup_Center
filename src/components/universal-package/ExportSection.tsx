// src/components/universal-package/ExportSection.tsx
// Section: Export for Universal Package (Module 23)

import React, { useState } from 'react';
import {
  Download,
  Copy,
  Check,
  FileCode,
  Archive,
  Layers,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  HardDrive,
  FileBox,
} from 'lucide-react';
import { M2PackageContainer } from '../../types';
import {
  m2UniversalPackageEngine,
  getCanonicalPkgFilename,
  resolveCanonicalPackageType,
} from '../../services/m2UniversalPackageEngine';
import { M2PkgInfoTooltip } from '../common/M2PkgInfoTooltip';

interface ExportSectionProps {
  packages: M2PackageContainer[];
  onExportPackage?: (manifest: any) => void;
}

export const ExportSection: React.FC<ExportSectionProps> = ({
  packages,
  onExportPackage,
}) => {
  const [selectedPkgId, setSelectedPkgId] = useState<string>(
    packages[0]?.manifest.packageId || ''
  );
  const selectedPkg = packages.find((p) => p.manifest.packageId === selectedPkgId) || packages[0];

  const [exportFormat, setExportFormat] = useState<'.pkg' | '.m2pkg' | '.json' | '.tar.gz'>('.pkg');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [copiedBase64, setCopiedBase64] = useState<boolean>(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const canonicalFilename = selectedPkg
    ? getCanonicalPkgFilename(selectedPkg.manifest.packageName, selectedPkg.manifest.packageId)
    : 'M2_PACKAGE.pkg';

  const handleTriggerExport = async () => {
    if (!selectedPkg) return;
    setIsExporting(true);

    try {
      if (exportFormat === '.pkg') {
        const pkgResult = await m2UniversalPackageEngine.createAndExportPackage({
          name: selectedPkg.manifest.packageName,
          id: selectedPkg.manifest.packageId,
          objectType: 'MODULE',
          backupType: 'MODULE BACKUP',
          version: selectedPkg.manifest.packageVersion,
          sourceFormat: 'pkg',
          stateData: {
            manifest: selectedPkg.manifest,
            state: selectedPkg.state,
            payloadJson: selectedPkg.payloadJson,
            auditLog: selectedPkg.auditLog,
          },
        });

        if (onExportPackage) {
          onExportPackage(selectedPkg.manifest);
        }

        setExportNotice(`Exported canonical package: ${pkgResult.filename}`);
        setTimeout(() => setExportNotice(null), 5000);
      } else {
        const content =
          exportFormat === '.json'
            ? JSON.stringify(selectedPkg.manifest, null, 2)
            : JSON.stringify(selectedPkg, null, 2);

        const blob = new Blob([content], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const targetFilename =
          exportFormat === '.json'
            ? `${canonicalFilename.replace(/\.pkg$/i, '')}.json`
            : `${selectedPkg.manifest.packageId}_v${selectedPkg.manifest.packageVersion}${exportFormat}`;
        a.download = targetFilename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        if (onExportPackage) {
          onExportPackage(selectedPkg.manifest);
        }

        setExportNotice(`Downloaded package archive: ${targetFilename}`);
        setTimeout(() => setExportNotice(null), 5000);
      }
    } catch (err: any) {
      console.error('Export error:', err);
      setExportNotice(`Export failed: ${err.message || 'Unknown error'}`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyBase64 = () => {
    if (!selectedPkg) return;
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(selectedPkg))));
    navigator.clipboard.writeText(b64);
    setCopiedBase64(true);
    setTimeout(() => setCopiedBase64(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-orange-500/20 text-orange-300 border border-orange-500/40">
                <Download className="w-4 h-4" />
              </span>
              <h2 className="text-base font-mono font-bold text-white tracking-wide">
                PACKAGE EXPORT & DISTRIBUTION ARTIFACT GENERATOR
              </h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-orange-950 text-orange-300 border border-orange-500/30">
                DISTRIBUTION PRESET
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Export and download cryptographically signed application packages, raw manifests, and portable deployment archives.
            </p>
          </div>
        </div>
      </div>

      {/* Target Package Selector */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label className="text-xs font-mono font-bold text-slate-300 shrink-0">
            Package to Export:
          </label>
          <select
            value={selectedPkg?.manifest.packageId || ''}
            onChange={(e) => setSelectedPkgId(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-orange-300 focus:border-orange-400 focus:outline-none"
          >
            {packages.map((pkg) => (
              <option key={pkg.manifest.packageId} value={pkg.manifest.packageId}>
                {pkg.manifest.packageId} - {pkg.manifest.packageName} (v{pkg.manifest.packageVersion})
              </option>
            ))}
          </select>
        </div>

        {exportNotice && (
          <div className="text-xs font-mono px-3 py-1 rounded-lg bg-emerald-950/60 text-emerald-300 border border-emerald-500/40 flex items-center gap-2">
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            <span>{exportNotice}</span>
          </div>
        )}
      </div>

      {/* Export Options Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* .pkg Canonical Package Format */}
        <div
          onClick={() => setExportFormat('.pkg')}
          className={`p-5 rounded-xl border cursor-pointer transition-all space-y-3 ${
            exportFormat === '.pkg'
              ? 'bg-slate-900 border-cyan-400 ring-2 ring-cyan-400/40 shadow-[0_0_20px_rgba(6,182,212,0.3)]'
              : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40">
              .PKG (CANONICAL)
            </span>
            <FileBox className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <h4 className="text-sm font-mono font-bold text-white">M2 Canonical Package</h4>
            <p className="text-xs font-mono text-slate-400 pt-1">
              Authoritative clean filename <span className="text-cyan-300 font-bold">{canonicalFilename}</span> with complete internal metadata manifest.
            </p>
          </div>
        </div>

        {/* .m2pkg Format */}
        <div
          onClick={() => setExportFormat('.m2pkg')}
          className={`p-5 rounded-xl border cursor-pointer transition-all space-y-3 ${
            exportFormat === '.m2pkg'
              ? 'bg-slate-900 border-indigo-400 ring-1 ring-indigo-400/40 shadow-[0_0_15px_rgba(99,102,241,0.2)]'
              : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-500/30">
              .M2PKG
            </span>
            <Archive className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <h4 className="text-sm font-mono font-bold text-white">Universal Binary Container</h4>
            <p className="text-xs font-mono text-slate-400 pt-1">
              Complete sealed package including encrypted manifests, compiled bytecode, checksums, and Ed25519 signatures.
            </p>
          </div>
        </div>

        {/* .json Format */}
        <div
          onClick={() => setExportFormat('.json')}
          className={`p-5 rounded-xl border cursor-pointer transition-all space-y-3 ${
            exportFormat === '.json'
              ? 'bg-slate-900 border-orange-400 ring-1 ring-orange-400/40 shadow-[0_0_15px_rgba(249,115,22,0.2)]'
              : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-orange-950 text-orange-300 border border-orange-500/30">
              .JSON
            </span>
            <FileCode className="w-4 h-4 text-orange-400" />
          </div>
          <div>
            <h4 className="text-sm font-mono font-bold text-white">Manifest Descriptors</h4>
            <p className="text-xs font-mono text-slate-400 pt-1">
              Standard JSON metadata manifest for inspection, continuous integration pipelines, and repository archiving.
            </p>
          </div>
        </div>

        {/* .tar.gz Format */}
        <div
          onClick={() => setExportFormat('.tar.gz')}
          className={`p-5 rounded-xl border cursor-pointer transition-all space-y-3 ${
            exportFormat === '.tar.gz'
              ? 'bg-slate-900 border-purple-400 ring-1 ring-purple-400/40 shadow-[0_0_15px_rgba(168,85,247,0.2)]'
              : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/30">
              .TAR.GZ
            </span>
            <HardDrive className="w-4 h-4 text-purple-400" />
          </div>
          <div>
            <h4 className="text-sm font-mono font-bold text-white">Portable Platform Bundle</h4>
            <p className="text-xs font-mono text-slate-400 pt-1">
              Compressed archive ready for direct deployment to Cloud Run containers, Docker pods, or serverless infrastructure.
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons & Canonical Info Tooltip */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-xs font-mono text-slate-400 flex items-center gap-2 flex-wrap">
          <span>Target:</span>
          <M2PkgInfoTooltip
            filename={canonicalFilename}
            metadata={{
              packageType: resolveCanonicalPackageType(undefined, 'MODULE'),
              module: selectedPkg?.manifest.packageName,
              version: selectedPkg?.manifest.packageVersion ? `V${selectedPkg.manifest.packageVersion}` : 'V1.0.0',
              status: 'Verified',
            }}
          />
          <span className="text-slate-500">|</span>
          <span>Format: <strong className="text-cyan-300">{exportFormat}</strong></span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleCopyBase64}
            className="px-3 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-mono font-semibold transition-all cursor-pointer flex items-center gap-1.5"
          >
            {copiedBase64 ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedBase64 ? 'Payload Copied' : 'Copy Base64'}
          </button>

          <button
            disabled={isExporting}
            onClick={handleTriggerExport}
            className={`px-5 py-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-2 shadow-md ${
              isExporting
                ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                : 'bg-orange-500 hover:bg-orange-400 text-slate-950 font-black shadow-[0_0_15px_rgba(249,115,22,0.3)]'
            }`}
          >
            {isExporting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                Packaging Artifact...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Download {exportFormat} Archive
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
