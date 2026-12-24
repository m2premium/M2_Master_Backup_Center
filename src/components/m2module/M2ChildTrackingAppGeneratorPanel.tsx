// src/components/m2module/M2ChildTrackingAppGeneratorPanel.tsx
// API Child Tracking App Generator Panel inside M2 Child Tracker
// Generates registered, zero-secret M2 Child Apps wired to m2ChildTrackingConnector,
// supports live multi-file inspection, clipboard copy, Deployed Child Apps bridge sync, and real ZIP export.

import React, { useState, useMemo } from 'react';
import JSZip from 'jszip';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FolderArchive,
  Layers,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import {
  buildDefaultPackageIdentity,
  ChildAppGeneratorFeatures,
  ChildGeneratorPlatform,
  generateChildTrackingAppBundle,
  GeneratedChildTrackingAppBundle,
  getChildTrackingAppGeneratorTemplates,
} from '../../services/m2ChildTrackingAppGenerator';
import { m2UniversalChildTrackingApiProvider } from '../../services/m2UniversalChildTrackingApiProvider';
import { m2ChildAppBridgeService } from '../../services/m2ChildAppBridgeService';
import { DevProjectFile } from '../../types';

interface M2ChildTrackingAppGeneratorPanelProps {
  defaultEndpoint: string;
  onNotify?: (ok: boolean, text: string) => void;
  onOpenRegisteredApps?: () => void;
  onOpenDeployedApps?: () => void;
}

export const M2ChildTrackingAppGeneratorPanel: React.FC<
  M2ChildTrackingAppGeneratorPanelProps
> = ({
  defaultEndpoint,
  onNotify,
  onOpenRegisteredApps,
  onOpenDeployedApps,
}) => {
  const templates = useMemo(() => getChildTrackingAppGeneratorTemplates(), []);

  const [appName, setAppName] = useState('M2 KidSafe Companion');
  const [appVersion, setAppVersion] = useState('1.0.0');
  const [platform, setPlatform] = useState<ChildGeneratorPlatform>('Android');
  const [packageIdentity, setPackageIdentity] = useState('com.m2.child.kidsafecompanion');
  const [pkgManuallyEdited, setPkgManuallyEdited] = useState(false);
  const [familyScopeId, setFamilyScopeId] = useState('FAM-NORTH-01');
  const [customEndpoint, setCustomEndpoint] = useState(defaultEndpoint);
  const [saveToBridge, setSaveToBridge] = useState(true);
  const [features, setFeatures] = useState<ChildAppGeneratorFeatures>(
    templates.defaultFeatures
  );

  const [generated, setGenerated] = useState<GeneratedChildTrackingAppBundle | null>(null);
  const [savedBridgeProjectId, setSavedBridgeProjectId] = useState<string | null>(null);
  const [activeFilePath, setActiveFilePath] = useState<string>(
    'src/integrations/m2ChildTrackingConnector.ts'
  );
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleAppNameChange = (value: string) => {
    setAppName(value);
    if (!pkgManuallyEdited) {
      setPackageIdentity(buildDefaultPackageIdentity(value));
    }
  };

  const applyPreset = (presetId: string) => {
    const preset = templates.presets.find((p) => p.id === presetId);
    if (!preset) return;
    setAppName(preset.appName);
    setPackageIdentity(preset.packageIdentity);
    setPkgManuallyEdited(true);
    setPlatform(preset.platform);
    setFamilyScopeId(preset.familyScopeId);
    setFeatures({ ...preset.features });
    setErrorText(null);
  };

  const handleResetEndpoint = () => {
    const liveCfg = m2UniversalChildTrackingApiProvider.getApiConfig();
    setCustomEndpoint(liveCfg.activeEndpoint);
    setErrorText(null);
  };

  const handleTestEndpoint = async () => {
    const res = await m2UniversalChildTrackingApiProvider.testApiConnection({
      endpoint: customEndpoint,
    });
    if (!res.success) {
      setErrorText(res.message);
    } else {
      setErrorText(null);
    }
    onNotify?.(res.success, `${res.message} (${res.latencyMs}ms)`);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setErrorText(null);

    try {
      // Resolve relative or internal endpoint to live browser origin when available
      let resolvedEndpoint = customEndpoint.trim();
      if (
        typeof window !== 'undefined' &&
        (resolvedEndpoint.startsWith('/') || resolvedEndpoint.includes('m2-master.internal'))
      ) {
        resolvedEndpoint = `${window.location.origin}/api/m2-child-tracking`;
      }

      const bundle = generateChildTrackingAppBundle({
        appName,
        appVersion,
        packageIdentity,
        platform,
        familyScopeId,
        customApiEndpoint: resolvedEndpoint,
        classification: 'CHILD_APP',
        features,
      });

      if (!bundle.success || !bundle.files || !bundle.registrationId) {
        const msg = bundle.error || 'Child app generation failed.';
        setErrorText(msg);
        onNotify?.(false, msg);
        return;
      }

      setGenerated(bundle);
      setActiveFilePath(bundle.files[0]?.path || 'src/integrations/m2ChildTrackingConnector.ts');

      if (saveToBridge) {
        const devFiles: DevProjectFile[] = bundle.files.map((f, idx) => ({
          id: `gen-${Date.now()}-${idx}`,
          name: f.name,
          path: f.path,
          category: f.category === 'docs' ? 'doc' : f.category === 'config' ? 'config' : 'source',
          type: 'file',
          language: f.language,
          size: f.size,
          content: f.content,
        }));

        const createdProj = m2ChildAppBridgeService.createProject(
          bundle.appName || appName,
          platform,
          `API-generated Child Tracking App (${bundle.registrationId}) connected via m2ChildTrackingConnector`,
          `Sabuwar manhajar Child Tracking (${bundle.registrationId}) mai hade da m2ChildTrackingConnector`,
          {
            classification: 'CHILD_APP',
            includeChildTracking: true,
            customEndpoint: bundle.apiEndpoint,
            validateBeforeActivating: true,
            existingRegistrationId: bundle.registrationId,
            customFiles: devFiles,
            version: bundle.appVersion,
          }
        );
        setSavedBridgeProjectId(createdProj.id);
      } else {
        setSavedBridgeProjectId(null);
      }

      onNotify?.(
        true,
        `Generated ${bundle.appName} (${bundle.registrationId}) with ${bundle.files.length} files and zero embedded master secrets.`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyFile = async (path: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedPath(path);
      setTimeout(() => setCopiedPath((prev) => (prev === path ? null : prev)), 2000);
    } catch {
      onNotify?.(false, 'Clipboard permission unavailable in this browser context.');
    }
  };

  const handleDownloadZip = async () => {
    if (!generated?.success || !generated.files) return;
    setIsDownloadingZip(true);
    try {
      const zip = new JSZip();
      const rootFolder = zip.folder(generated.appSlug || 'm2-child-tracking-app');
      for (const file of generated.files) {
        rootFolder?.file(file.path, file.content);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${generated.appSlug || 'm2-child-tracking-app'}-${generated.registrationId || 'bundle'}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      onNotify?.(true, `Downloaded ZIP bundle for ${generated.appName} (${generated.registrationId}).`);
    } finally {
      setIsDownloadingZip(false);
    }
  };

  const activeFile =
    generated?.files?.find((f) => f.path === activeFilePath) || generated?.files?.[0] || null;

  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-slate-100">
            API Child Tracking App Generator
          </h3>
          <p className="text-xs text-slate-400">
            Generate complete M2 Child Apps pre-wired with the Universal Child Tracking Connector (m2ChildTrackingConnector), unique App Registration ID, Guardian consent UI, and downloadable project ZIP.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {templates.presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-xs text-slate-200 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              Preset: {preset.appName.replace('M2 ', '')}
            </button>
          ))}
        </div>
      </div>

      {errorText && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-xs text-rose-200 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorText}</span>
        </div>
      )}

      {/* Main 2-Column Generator Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column: Generator Configuration Form */}
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h4 className="text-xs font-semibold text-slate-100">
              Child App Specification
            </h4>
            <span className="text-[11px] font-mono text-slate-400">
              Contract: m2ChildTrackingConnector
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="text-slate-300 font-medium block">Application Name</label>
              <input
                type="text"
                value={appName}
                onChange={(e) => handleAppNameChange(e.target.value)}
                placeholder="e.g. M2 Schools Kid Tracker"
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 focus:border-cyan-500 focus:outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-slate-300 font-medium block">Version</label>
                <input
                  type="text"
                  value={appVersion}
                  onChange={(e) => setAppVersion(e.target.value)}
                  placeholder="1.0.0"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono tabular-nums text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-medium block">Family Scope ID</label>
                <input
                  type="text"
                  value={familyScopeId}
                  onChange={(e) => setFamilyScopeId(e.target.value)}
                  placeholder="FAM-NORTH-01"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium block">Target Platform</label>
              <div className="grid grid-cols-4 gap-1.5 p-1 rounded-lg bg-slate-950 border border-slate-800">
                {templates.platforms.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPlatform(p.id)}
                    className={`py-1.5 px-2 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      platform === p.id
                        ? 'bg-cyan-600 text-slate-950 font-semibold'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {p.id}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-medium block">Package Identity</label>
              <input
                type="text"
                value={packageIdentity}
                onChange={(e) => {
                  setPkgManuallyEdited(true);
                  setPackageIdentity(e.target.value);
                }}
                placeholder="com.m2.child.appname"
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus:border-cyan-500 focus:outline-none"
                required
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-slate-300 font-medium">Father Tracking API Endpoint</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetEndpoint}
                    className="text-[11px] text-cyan-400 hover:text-cyan-300 cursor-pointer"
                  >
                    Use Central Default
                  </button>
                  <button
                    type="button"
                    onClick={handleTestEndpoint}
                    className="text-[11px] text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <Wifi className="w-3 h-3 text-cyan-400" />
                    <span>Test</span>
                  </button>
                </div>
              </div>
              <input
                type="text"
                value={customEndpoint}
                onChange={(e) => setCustomEndpoint(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus:border-cyan-500 focus:outline-none"
                required
              />
            </div>

            {/* Feature Checkboxes */}
            <div className="pt-1 space-y-2 border-t border-slate-800">
              <span className="text-slate-300 font-medium block pt-2">
                Included Tracking Capabilities
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={features.foregroundGps}
                    onChange={(e) =>
                      setFeatures((prev) => ({ ...prev, foregroundGps: e.target.checked }))
                    }
                  />
                  <span>Foreground GPS</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={features.backgroundLocation}
                    onChange={(e) =>
                      setFeatures((prev) => ({ ...prev, backgroundLocation: e.target.checked }))
                    }
                  />
                  <span>Background Location</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={features.guardianConsentUi}
                    onChange={(e) =>
                      setFeatures((prev) => ({ ...prev, guardianConsentUi: e.target.checked }))
                    }
                  />
                  <span>Guardian Consent UI</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={features.offlineQueue}
                    onChange={(e) =>
                      setFeatures((prev) => ({ ...prev, offlineQueue: e.target.checked }))
                    }
                  />
                  <span>Offline Sync Queue</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={features.autoHeartbeat}
                    onChange={(e) =>
                      setFeatures((prev) => ({ ...prev, autoHeartbeat: e.target.checked }))
                    }
                  />
                  <span>Automatic Status Heartbeat</span>
                </label>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800">
              <label className="flex items-center gap-2 text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveToBridge}
                  onChange={(e) => setSaveToBridge(e.target.checked)}
                />
                <span>Also add to Deployed Child Apps & Preview Center</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className="w-full py-2.5 px-4 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>{isGenerating ? 'Generating Child App...' : 'Generate Child Tracking App'}</span>
          </button>
        </form>

        {/* Right Column: Generated Bundle Code & Export */}
        <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
          {!generated || !generated.files ? (
            <div className="py-12 px-4 text-center space-y-3">
              <FileCode2 className="w-8 h-8 text-cyan-400 mx-auto" />
              <h4 className="text-sm font-semibold text-slate-100">
                Ready to Generate Child Tracking Application
              </h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Configure your Child App name, target platform, and tracking permissions on the left, then select Generate Child Tracking App to mint a unique Registration ID, audit source files, and export a ready-to-run ZIP bundle.
              </p>
            </div>
          ) : (
            <>
              {/* Registration & Zero-Secret Metadata Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <h4 className="text-sm font-semibold text-slate-100">
                      {generated.appName}
                    </h4>
                  </div>
                  <p className="text-xs font-mono tabular-nums text-slate-400">
                    {generated.registrationId} · {generated.platform} · {generated.packageIdentity} · {generated.files.length} files · Audit: {generated.securityAudit?.passed ? '0 master secrets' : 'FAILED'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleDownloadZip}
                    disabled={isDownloadingZip}
                    className="px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-semibold text-xs flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isDownloadingZip ? 'Packaging...' : 'Download ZIP'}</span>
                  </button>

                  {activeFile && (
                    <button
                      type="button"
                      onClick={() => handleCopyFile(activeFile.path, activeFile.content)}
                      className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      {copiedPath === activeFile.path ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-300" />
                      )}
                      <span>{copiedPath === activeFile.path ? 'Copied' : 'Copy File'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* File Explorer Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-800">
                {generated.files.map((file) => (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setActiveFilePath(file.path)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      activeFile?.path === file.path
                        ? 'bg-slate-800 text-cyan-300 border border-cyan-500/40'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-950'
                    }`}
                  >
                    {file.path}
                  </button>
                ))}
              </div>

              {/* Active File Source Viewer */}
              {activeFile && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400">
                    <span>{activeFile.path}</span>
                    <span>{activeFile.size.toLocaleString()} bytes</span>
                  </div>
                  <pre className="rounded-lg border border-slate-800 bg-slate-950 p-3.5 text-[11px] font-mono text-slate-200 overflow-x-auto max-h-80 overflow-y-auto">
                    <code>{activeFile.content}</code>
                  </pre>
                </div>
              )}

              {/* Verification Checklist + Cross-Module Actions */}
              <div className="border-t border-slate-800 pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1 text-slate-300">
                  {generated.checklist?.slice(0, 3).map((item, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {onOpenRegisteredApps && (
                    <button
                      type="button"
                      onClick={onOpenRegisteredApps}
                      className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-200 text-xs flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Registered Apps</span>
                    </button>
                  )}
                  {savedBridgeProjectId && onOpenDeployedApps && (
                    <button
                      type="button"
                      onClick={onOpenDeployedApps}
                      className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-200 text-xs flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <FolderArchive className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Deployed Apps</span>
                    </button>
                  )}
                  {savedBridgeProjectId && (
                    <button
                      type="button"
                      onClick={() =>
                        window.dispatchEvent(new CustomEvent('m2:navigate', { detail: 'preview-app' }))
                      }
                      className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-200 text-xs flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Open Preview</span>
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
