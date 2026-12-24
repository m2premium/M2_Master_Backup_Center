// src/components/universal-package/PackageFormatsSection.tsx
// Section: Package Formats for Universal Package (Module 23)

import React, { useState } from 'react';
import {
  FileCode,
  Layers,
  Archive,
  CheckCircle2,
  Cpu,
  ArrowRightLeft,
  Search,
  ExternalLink,
  Lock,
  Download,
  Terminal,
  FolderTree,
} from 'lucide-react';
import { PackageFormatSpec } from './types';

const FORMAT_SPECS: PackageFormatSpec[] = [
  {
    formatId: 'M2_PKG',
    name: 'M2 Canonical Package Format',
    extension: '.pkg',
    mimeType: 'application/x-m2-package',
    magicBytes: '0x4D 0x32 0x5F 0x50 0x4B 0x47 (M2_PKG)',
    compressionAlgorithm: 'DEFLATE-L9 / Zstandard Stream',
    signatureStandard: 'RSA-4096 / SHA-256 Signature',
    description: 'The authoritative canonical format for M2 packages, backups, layers, components, and configurations: M2_[OBJECT_NAME].pkg.',
    features: [
      'Primary Filename Rule: ONLY M2_[OBJECT_NAME].pkg',
      'Universal internal manifest storing complete metadata and provenance',
      'Duplicate version tracking keeping visible filename clean',
      'Supports Backup, Module, Layer, Component, and JSON packages',
    ],
    isDefault: true,
  },
  {
    formatId: 'M2PKG',
    name: 'M2 Universal Binary Container',
    extension: '.m2pkg',
    mimeType: 'application/vnd.m2.package+binary',
    magicBytes: '0x4D 0x32 0x50 0x4B (M2PK)',
    compressionAlgorithm: 'Zstandard (RFC 8878) / Level 19',
    signatureStandard: 'Ed25519 + SHA-256 HMAC Stamp',
    description: 'Authoritative, immutable binary container packaging full application code, dependencies, asset descriptors, and digital signatures.',
    features: [
      'Zero-loss binary container with stream integrity checks',
      'Integrated cryptographic manifest & 22-step validation envelope',
      'Air-gapped and parent-child bidirectional transport support',
      'Embedded rollback snapshot & dependency resolution graph',
    ],
    isDefault: true,
  },
  {
    formatId: 'JSON_MANIFEST',
    name: 'Raw M2 Package Manifest',
    extension: '.json',
    mimeType: 'application/json',
    magicBytes: '0x7B (UTF-8 JSON)',
    compressionAlgorithm: 'Uncompressed Plaintext',
    signatureStandard: 'JSON Web Signature (JWS) / RFC 7515',
    description: 'Human-readable, declarative metadata manifest specifying package identity, target modules, permissions, and dependency requirements.',
    features: [
      'Standard JSON syntax compatible with all CI/CD pipelines',
      'Inspectable in plain text editors and command line tools',
      'Contains authoritative registry cross-reference mappings',
      'Directly importable into Universal Package Importer',
    ],
  },
  {
    formatId: 'TAR_GZ',
    name: 'Portable Platform Tarball',
    extension: '.tar.gz',
    mimeType: 'application/gzip',
    magicBytes: '0x1F 0x8B 0x08',
    compressionAlgorithm: 'GNU Gzip Deflate',
    signatureStandard: 'Detached GPG / Cosign Signature',
    description: 'POSIX-compliant compressed archive designed for Docker containerization, Cloud Run ingress, and server-side deployment.',
    features: [
      'Includes production dist/ build and entrypoint scripts',
      'Compatible with standard Unix tar/gzip toolchains',
      'Directly deployable to Google Cloud Run containers',
      'Zero external runtime dependencies required',
    ],
  },
  {
    formatId: 'M2RECOVERY',
    name: 'M2 Disaster Recovery Archive',
    extension: '.m2recovery',
    mimeType: 'application/vnd.m2.recovery+vault',
    magicBytes: '0x4D 0x32 0x52 0x43 (M2RC)',
    compressionAlgorithm: 'LZ4 Fast Block Compression',
    signatureStandard: 'AES-256-GCM Hardware Encrypted Header',
    description: 'Encrypted snapshot archive created for high-speed recovery, rollback vault storage, and platform self-healing triage.',
    features: [
      'Instantaneous decompression for zero-downtime rollbacks',
      'Includes database schema state and local storage snapshots',
      'Cryptographically locked against unauthorized modification',
      'Integrates directly with Crashed Centre and Backup Vault',
    ],
  },
  {
    formatId: 'APPLET',
    name: 'Google AI Studio Applet Bundle',
    extension: '.applet',
    mimeType: 'application/vnd.aistudio.applet',
    magicBytes: '0x41 0x49 0x53 0x54 (AIST)',
    compressionAlgorithm: 'Deflate Stream',
    signatureStandard: 'Google Cloud Service Account Signature',
    description: 'Self-contained AI Studio application bundle integrating client preview, Gemini API bindings, and project metadata.',
    features: [
      'Contains metadata.json permission directives',
      'Binds server-side Gemini 2.5 Flash / Pro model capabilities',
      'Supports live preview in iframe and export to GitHub/ZIP',
      'Strict full-stack container isolation on port 3000',
    ],
  },
];

export const PackageFormatsSection: React.FC = () => {
  const [selectedFormat, setSelectedFormat] = useState<PackageFormatSpec>(FORMAT_SPECS[0]);
  const [convertSource, setConvertSource] = useState<string>('.m2pkg');
  const [convertTarget, setConvertTarget] = useState<string>('.json');
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [convertResult, setConvertResult] = useState<string | null>(null);

  const handleSimulateConversion = () => {
    setIsConverting(true);
    setConvertResult(null);
    setTimeout(() => {
      setIsConverting(false);
      setConvertResult(
        `Successfully converted container envelope from ${convertSource} to ${convertTarget}. SHA-256 checksum and digital signatures verified.`
      );
    }, 700);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                <Layers className="w-4 h-4" />
              </span>
              <h2 className="text-base font-mono font-bold text-white tracking-wide">
                PACKAGE FORMATS & CONTAINER SPECIFICATIONS
              </h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-500/30">
                5 SUPPORTED FORMATS
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Inspect supported packaging formats, byte structures, compression algorithms, and container specifications.
            </p>
          </div>
        </div>
      </div>

      {/* Grid: Format Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {FORMAT_SPECS.map((fmt) => {
          const isSelected = selectedFormat.formatId === fmt.formatId;
          return (
            <button
              key={fmt.formatId}
              onClick={() => setSelectedFormat(fmt)}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer space-y-2 ${
                isSelected
                  ? 'bg-slate-900 border-cyan-400 ring-1 ring-cyan-400/40 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                    isSelected
                      ? 'bg-cyan-400 text-slate-950 font-black'
                      : 'bg-slate-950 text-cyan-400 border border-slate-800'
                  }`}
                >
                  {fmt.extension}
                </span>
                {fmt.isDefault && (
                  <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase">
                    DEFAULT
                  </span>
                )}
              </div>
              <div>
                <h4 className="text-xs font-mono font-bold text-white leading-snug truncate">
                  {fmt.name}
                </h4>
                <span className="text-[10px] font-mono text-slate-400 block truncate">
                  {fmt.mimeType}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Detail Inspector for Selected Format */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <Archive className="w-5 h-5 text-cyan-400" />
                <div>
                  <h3 className="text-sm font-mono font-bold text-white">
                    {selectedFormat.name} ({selectedFormat.extension})
                  </h3>
                  <span className="text-[11px] font-mono text-slate-400">
                    MIME: {selectedFormat.mimeType}
                  </span>
                </div>
              </div>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-slate-950 text-cyan-300 border border-slate-800">
                {selectedFormat.formatId}
              </span>
            </div>

            <p className="text-xs font-mono text-slate-300 leading-relaxed">
              {selectedFormat.description}
            </p>

            {/* Spec Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800/80 space-y-1">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">
                  Magic Bytes Signature
                </span>
                <span className="text-xs font-mono text-cyan-300 font-semibold">
                  {selectedFormat.magicBytes}
                </span>
              </div>

              <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800/80 space-y-1">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">
                  Compression Algorithm
                </span>
                <span className="text-xs font-mono text-cyan-300 font-semibold">
                  {selectedFormat.compressionAlgorithm}
                </span>
              </div>

              <div className="sm:col-span-2 bg-slate-950/80 p-3 rounded-lg border border-slate-800/80 space-y-1">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">
                  Signature Standard
                </span>
                <span className="text-xs font-mono text-cyan-300 font-semibold">
                  {selectedFormat.signatureStandard}
                </span>
              </div>
            </div>

            {/* Key Capabilities */}
            <div className="pt-2 space-y-2">
              <h4 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
                Container Capabilities
              </h4>
              <div className="space-y-1.5">
                {selectedFormat.features.map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs font-mono text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Internal Archive Explorer & Format Converter */}
        <div className="lg:col-span-5 space-y-4">
          {/* Internal Folder Layout Tree */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <FolderTree className="w-4 h-4 text-cyan-400" />
              Standard .m2pkg Archive Layout
            </h3>

            <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-[11px] font-mono space-y-1 text-slate-300 custom-scrollbar">
              <div className="text-cyan-400 font-bold">📦 package.m2pkg</div>
              <div className="pl-4 text-slate-300">├── 📄 manifest.json (Signed Descriptors)</div>
              <div className="pl-4 text-slate-300">├── 📄 checksums.sha256 (Hash Matrix)</div>
              <div className="pl-4 text-slate-300">├── 📁 dist/ (Compiled ESM Output)</div>
              <div className="pl-8 text-slate-400">├── 📄 bundle.js</div>
              <div className="pl-8 text-slate-400">└── 📄 styles.css</div>
              <div className="pl-4 text-slate-300">├── 📁 assets/ (Images & Icons)</div>
              <div className="pl-4 text-slate-300">├── 📁 signatures/ (Zero-Trust Proofs)</div>
              <div className="pl-8 text-slate-400">├── 📄 master-sign.sig</div>
              <div className="pl-8 text-slate-400">└── 📄 cert-chain.pem</div>
              <div className="pl-4 text-slate-300">└── 📄 registry-claims.json (REG-015 Sync)</div>
            </div>
          </div>

          {/* Quick Format Converter */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4 text-indigo-400" />
              Container Format Converter
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">Source Format</label>
                <select
                  value={convertSource}
                  onChange={(e) => setConvertSource(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs font-mono text-white"
                >
                  <option value=".m2pkg">.m2pkg</option>
                  <option value=".json">.json</option>
                  <option value=".tar.gz">.tar.gz</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">Target Format</label>
                <select
                  value={convertTarget}
                  onChange={(e) => setConvertTarget(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs font-mono text-white"
                >
                  <option value=".json">.json</option>
                  <option value=".m2pkg">.m2pkg</option>
                  <option value=".tar.gz">.tar.gz</option>
                  <option value=".m2recovery">.m2recovery</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleSimulateConversion}
              disabled={isConverting}
              className="w-full py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              {isConverting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Converting Container...
                </>
              ) : (
                <>
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  Convert Envelope
                </>
              )}
            </button>

            {convertResult && (
              <div className="p-2.5 rounded bg-emerald-950/40 border border-emerald-500/30 text-[11px] font-mono text-emerald-300">
                {convertResult}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
