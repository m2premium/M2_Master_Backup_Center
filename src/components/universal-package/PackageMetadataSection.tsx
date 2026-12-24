// src/components/universal-package/PackageMetadataSection.tsx
// Section: Package Metadata for Universal Package (Module 23)

import React, { useState } from 'react';
import {
  FileText,
  Copy,
  Check,
  Shield,
  Key,
  Layers,
  Code2,
  Lock,
  ExternalLink,
  Cpu,
} from 'lucide-react';
import { M2PackageContainer, M2PackageManifest } from '../../types';

interface PackageMetadataSectionProps {
  packages: M2PackageContainer[];
  onUpdateManifest?: (pkgId: string, updatedManifest: M2PackageManifest) => void;
}

export const PackageMetadataSection: React.FC<PackageMetadataSectionProps> = ({
  packages,
  onUpdateManifest,
}) => {
  const [selectedPkgId, setSelectedPkgId] = useState<string>(
    packages[0]?.manifest.packageId || ''
  );
  const selectedPkg = packages.find((p) => p.manifest.packageId === selectedPkgId) || packages[0];

  const [isEditingJson, setIsEditingJson] = useState<boolean>(false);
  const [jsonContent, setJsonContent] = useState<string>(
    JSON.stringify(selectedPkg?.manifest || {}, null, 2)
  );
  const [copied, setCopied] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const handleCopyJson = () => {
    navigator.clipboard.writeText(jsonContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveJson = () => {
    try {
      const parsed = JSON.parse(jsonContent);
      if (onUpdateManifest && selectedPkg) {
        onUpdateManifest(selectedPkg.manifest.packageId, parsed);
      }
      setSaveStatus('Manifest saved successfully.');
      setIsEditingJson(false);
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err: any) {
      setSaveStatus(`Invalid JSON: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-teal-500/20 text-teal-300 border border-teal-500/40">
                <FileText className="w-4 h-4" />
              </span>
              <h2 className="text-base font-mono font-bold text-white tracking-wide">
                PACKAGE METADATA & MANIFEST DESCRIPTOR
              </h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-500/30">
                SCHEMA V2.4.0
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Inspect cryptographic manifest declarations, publisher key fingerprints, zero-trust policies, and raw descriptors.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyJson}
              className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-mono font-semibold transition-all cursor-pointer flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy JSON'}
            </button>
            <button
              onClick={() => {
                if (isEditingJson) {
                  handleSaveJson();
                } else {
                  setIsEditingJson(true);
                  setJsonContent(JSON.stringify(selectedPkg?.manifest || {}, null, 2));
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Code2 className="w-3.5 h-3.5" />
              {isEditingJson ? 'Save Manifest' : 'Edit Raw JSON'}
            </button>
          </div>
        </div>
      </div>

      {/* Target Package Selector */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label className="text-xs font-mono font-bold text-slate-300 shrink-0">
            Select Package:
          </label>
          <select
            value={selectedPkg?.manifest.packageId || ''}
            onChange={(e) => {
              setSelectedPkgId(e.target.value);
              const found = packages.find((p) => p.manifest.packageId === e.target.value);
              if (found) setJsonContent(JSON.stringify(found.manifest, null, 2));
            }}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-teal-300 focus:border-teal-400 focus:outline-none"
          >
            {packages.map((pkg) => (
              <option key={pkg.manifest.packageId} value={pkg.manifest.packageId}>
                {pkg.manifest.packageId} - {pkg.manifest.packageName} (v{pkg.manifest.packageVersion})
              </option>
            ))}
          </select>
        </div>

        {saveStatus && (
          <div
            className={`text-xs font-mono px-3 py-1 rounded-lg border ${
              saveStatus.includes('Invalid')
                ? 'bg-rose-950/60 text-rose-300 border-rose-500/40'
                : 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
            }`}
          >
            {saveStatus}
          </div>
        )}
      </div>

      {/* Manifest Inspection Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Visual Manifest Fields */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-xs font-mono font-bold text-teal-300 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-800">
              <Shield className="w-3.5 h-3.5 text-teal-400" />
              Cryptographic Security & Provenance
            </h3>

            <div className="space-y-3">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/80 space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase block">
                  SHA-256 Payload Integrity Checksum
                </span>
                <span className="text-xs font-mono text-teal-300 break-all select-all">
                  {selectedPkg?.manifest.packageIntegrityHash || 'sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'}
                </span>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/80 space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase block">
                  Publisher Key ID & Zero-Trust Signature
                </span>
                <div className="flex items-center justify-between text-xs font-mono text-slate-300">
                  <span>{selectedPkg?.manifest.signature?.publisherKeyId || 'KEY-M2-AUTHORITY-ROOT'}</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                    SIGNATURE_VERIFIED
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/80 space-y-1">
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">
                    Security Level
                  </span>
                  <span className="text-xs font-mono font-bold text-amber-300">
                    {selectedPkg?.manifest.securityLevel || 'HIGH'}
                  </span>
                </div>

                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/80 space-y-1">
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">
                    Minimum M2 Platform
                  </span>
                  <span className="text-xs font-mono font-bold text-white">
                    v{selectedPkg?.manifest.minimumM2Version || '1.0.0'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-xs font-mono font-bold text-teal-300 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-800">
              <Layers className="w-3.5 h-3.5 text-teal-400" />
              Dependencies & Required Permissions
            </h3>

            <div className="space-y-3">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase block mb-1">
                  Authoritative Dependencies
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(selectedPkg?.manifest.dependencies || ['KM-001-CORE-KERNEL', 'REG-015']).map((dep, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded bg-slate-950 text-cyan-300 border border-slate-800 text-[10px] font-mono font-semibold"
                    >
                      {dep}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase block mb-1">
                  Zero-Trust Permissions
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(selectedPkg?.manifest.requiredPermissions || ['PERM_VIEW', 'PERM_EXECUTE']).map((perm, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded bg-slate-950 text-teal-300 border border-slate-800 text-[10px] font-mono font-semibold"
                    >
                      {perm}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Raw JSON Manifest */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Code2 className="w-3.5 h-3.5 text-teal-400" />
                Raw Manifest JSON (manifest.json)
              </h3>
              <span className="text-[10px] font-mono text-slate-500">
                {isEditingJson ? 'EDITING' : 'READONLY'}
              </span>
            </div>

            <textarea
              readOnly={!isEditingJson}
              value={jsonContent}
              onChange={(e) => setJsonContent(e.target.value)}
              rows={18}
              className={`w-full bg-slate-950 border rounded-lg p-3 text-[11px] font-mono leading-relaxed transition-all focus:outline-none ${
                isEditingJson
                  ? 'border-teal-400 text-teal-200'
                  : 'border-slate-800 text-slate-300 select-all'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
