import React, { useState, useEffect } from 'react';
import {
  AppWindow,
  Box,
  CheckCircle2,
  Download,
  FolderGit2,
  Globe,
  Laptop,
  Layers,
  Monitor,
  Plus,
  RefreshCw,
  Smartphone,
  Sparkles,
  Upload,
  Trash2,
  Shield,
  AlertTriangle,
} from 'lucide-react';
import { AppArchitectureType, BuildTargetOS, PlatformApplication } from '../types';
import { m2VisibilityEngine } from '../services/m2VisibilityEngine';
import { M2AppUninstallConfirmDialog } from './common/M2AppUninstallConfirmDialog';
import { m2UniversalChildTrackingApiProvider } from '../services/m2UniversalChildTrackingApiProvider';
import {
  detectChildAppClassification,
  m2UniversalChildTrackingConnector,
  UNIVERSAL_CHILD_TRACKING_DISPLAY_NAME,
} from '../services/m2UniversalChildTrackingConnector';
import { ChildAppClassification } from '../types/m2UniversalChildTrackingTypes';

interface ApplicationsManagerViewProps {
  applications: PlatformApplication[];
  onCreateApp: (app: Partial<PlatformApplication> & {
    classification?: ChildAppClassification;
    includeChildTracking?: boolean;
    customEndpoint?: string;
  }) => void;
}

export const ApplicationsManagerView: React.FC<ApplicationsManagerViewProps> = ({
  applications,
  onCreateApp,
}) => {
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [selectedApp, setSelectedApp] = useState<PlatformApplication | null>(applications[0] || null);

  // Sync selectedApp when applications change
  useEffect(() => {
    if (selectedApp && !applications.some((a) => a.id === selectedApp.id)) {
      setSelectedApp(applications[0] || null);
    }
  }, [applications, selectedApp]);

  // Form state
  const [appName, setAppName] = useState<string>('');
  const [archType, setArchType] = useState<AppArchitectureType>('Single Application');
  const [selectedTargets, setSelectedTargets] = useState<BuildTargetOS[]>(['Web', 'PWA']);
  const [description, setDescription] = useState<string>('');
  const [appClassification, setAppClassification] = useState<ChildAppClassification>('CHILD_APP');
  const [enableChildTracking, setEnableChildTracking] = useState<boolean>(true);
  const [trackingEndpoint, setTrackingEndpoint] = useState<string>(() => m2UniversalChildTrackingApiProvider.getApiConfig().activeEndpoint);
  const [connValidationMsg, setConnValidationMsg] = useState<{ valid: boolean; text: string } | null>(null);

  const allOsTargets: BuildTargetOS[] = ['Android', 'iOS', 'Web', 'PWA', 'Windows', 'Linux', 'macOS'];

  const toggleTarget = (target: BuildTargetOS) => {
    setSelectedTargets((prev) =>
      prev.includes(target) ? prev.filter((t) => t !== target) : [...prev, target]
    );
  };

  const handleValidateEndpoint = async () => {
    const res = await m2UniversalChildTrackingApiProvider.testApiConnection({
      endpoint: trackingEndpoint,
    });
    setConnValidationMsg({
      valid: res.success,
      text: res.success ? `Connection ready (${res.latencyMs}ms)` : res.message,
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appName) return;

    const detected = detectChildAppClassification({
      name: appName,
      description,
      explicitClassification: appClassification,
    });

    const prepared = m2UniversalChildTrackingConnector.prepareFutureChildAppIntegration({
      appName,
      platform: selectedTargets[0] || 'Web',
      description,
      explicitClassification: detected,
      enabledByAdmin: enableChildTracking,
      customEndpoint: trackingEndpoint,
      validateBeforeActivating: true,
    });

    onCreateApp({
      name: appName,
      architectureType: archType,
      targets: selectedTargets,
      description,
      classification: detected,
      includeChildTracking: prepared.enabled,
      customEndpoint: trackingEndpoint,
      childTrackingIntegration: {
        enabled: prepared.enabled,
        classification: prepared.classification,
        connectorId: prepared.connectorId,
        appRegistrationId: prepared.appRegistrationId,
        apiEndpoint: prepared.apiEndpoint,
        connectionValidated: prepared.connectionValidated,
      },
    });

    setShowCreateModal(false);
    setAppName('');
    setDescription('');
    setConnValidationMsg(null);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-blue-400 font-semibold uppercase tracking-wider">
              MOD-007 APPLICATION LIFECYCLE
            </span>
            <span className="rounded bg-blue-500/10 px-1.5 py-0.5 text-[10px] text-blue-400 border border-blue-500/20">
              CROSS-PLATFORM
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-100 mt-1">Application Lifecycle & Multi-Target Engine</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Create, Restore, Import, Export, Build, Deploy & Monitor applications targeting Android, iOS, Web, PWA, Windows, Linux, macOS.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 shadow-lg shadow-blue-600/30 transition-all active:scale-95"
        >
          <Plus className="h-4 w-4" />
          <span>Provision New Application</span>
        </button>
      </div>

      {/* Main Apps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {applications.map((app) => {
          const isSelected = selectedApp?.id === app.id;
          return (
            <div
              key={app.id}
              onClick={() => setSelectedApp(app)}
              className={`cursor-pointer rounded-2xl border p-5 transition-all space-y-4 ${
                isSelected
                  ? 'border-blue-500/60 bg-blue-500/10 shadow-lg'
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
                    <AppWindow className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-100 text-sm">{app.name}</h3>
                    <p className="text-[10px] font-mono text-slate-400">{app.id}</p>
                  </div>
                </div>

                <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono text-emerald-400 border border-emerald-500/20">
                  {app.status}
                </span>
              </div>

              <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{app.description}</p>

              <div className="space-y-1.5 text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>Architecture:</span>
                  <span className="font-semibold text-slate-200">{app.architectureType}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tenants:</span>
                  <span className="font-mono text-blue-400">{app.tenantCount || 1} Active</span>
                </div>
                <div className="flex justify-between">
                  <span>Inherited Foundation:</span>
                  <span className="font-mono text-emerald-400">CMD-001 V2.0.0</span>
                </div>
                {app.childTrackingIntegration?.enabled && (
                  <div className="flex justify-between">
                    <span>M2 Child Tracking:</span>
                    <span className="font-mono text-cyan-400">
                      {app.childTrackingIntegration.appRegistrationId || 'ACTIVE'}
                    </span>
                  </div>
                )}
              </div>

              {/* Targets OS Chips & Visibility Engine Action Bar */}
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1">
                  {app.targets.map((target) => (
                    <span
                      key={target}
                      className="rounded bg-slate-950 px-2 py-0.5 font-mono text-[10px] text-slate-300 border border-slate-800"
                    >
                      {target}
                    </span>
                  ))}
                </div>

                {/* DELETE_APP Capability Governed by Visibility Engine */}
                {(() => {
                  const eligibility = m2VisibilityEngine.evaluateEligibility(app, 'DELETE_APP');
                  if (eligibility.visible) {
                    return (
                      <button
                        id={`m2-app-uninstall-${app.id}`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          m2VisibilityEngine.initiateCapability(app, 'DELETE_APP');
                        }}
                        className="px-2 py-1 rounded-lg bg-rose-950/40 hover:bg-rose-600 hover:text-white text-rose-300 text-[11px] font-mono font-medium flex items-center gap-1 transition-all border border-rose-500/30 cursor-pointer shadow-sm"
                        title="Uninstall application and remove all associated code"
                      >
                        <Trash2 className="w-3 h-3 text-rose-400" />
                        <span>Uninstall</span>
                      </button>
                    );
                  }
                  if (eligibility.isProtected) {
                    return (
                      <span
                        id={`m2-app-protected-${app.id}`}
                        className="px-2 py-0.5 rounded-lg text-[10px] font-mono text-amber-400 bg-amber-950/30 border border-amber-500/20 flex items-center gap-1 cursor-default"
                        title={eligibility.reasonMessage || 'Protected system application'}
                      >
                        <Shield className="w-3 h-3 text-amber-400" />
                        <span>Protected</span>
                      </span>
                    );
                  }
                  return null;
                })()}
              </div>
            </div>
          );
        })}
      </div>

      {/* App Inspector & Lifecycle Action Center */}
      {selectedApp && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <span className="text-[10px] font-mono text-slate-500">SELECTED APP GOVERNANCE</span>
              <h2 className="font-bold text-slate-100 text-base">{selectedApp.name}</h2>
            </div>
            <div className="flex items-center gap-2">
              {m2VisibilityEngine.evaluateEligibility(selectedApp, 'DELETE_APP').isProtected && (
                <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[10px] font-mono text-amber-400 border border-amber-500/20 flex items-center gap-1">
                  <Shield className="w-3 h-3 text-amber-400" />
                  Protected Core Infrastructure
                </span>
              )}
              <span className="font-mono text-xs text-blue-400 font-bold">V{selectedApp.version}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <button className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 font-semibold text-slate-200 hover:bg-slate-800">
              <RefreshCw className="h-4 w-4 text-blue-400" />
              <span>Update / Upgrade</span>
            </button>
            <button className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 font-semibold text-slate-200 hover:bg-slate-800">
              <Download className="h-4 w-4 text-emerald-400" />
              <span>Export Package</span>
            </button>
            <button className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 font-semibold text-slate-200 hover:bg-slate-800">
              <Upload className="h-4 w-4 text-indigo-400" />
              <span>Import Snapshot</span>
            </button>
            <button className="flex items-center justify-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 p-3 font-semibold text-blue-300 hover:bg-blue-500/20">
              <Sparkles className="h-4 w-4 text-blue-400" />
              <span>Build All Targets</span>
            </button>

            {/* DELETE_APP Governance Action */}
            {(() => {
              const selectedEligibility = m2VisibilityEngine.evaluateEligibility(selectedApp, 'DELETE_APP');
              if (selectedEligibility.visible) {
                return (
                  <button
                    id={`m2-governance-uninstall-${selectedApp.id}`}
                    onClick={() => m2VisibilityEngine.initiateCapability(selectedApp, 'DELETE_APP')}
                    className="flex items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 font-semibold text-rose-300 hover:bg-rose-900/60 cursor-pointer transition-all shadow-sm"
                    title="Uninstall selected application completely"
                  >
                    <Trash2 className="h-4 w-4 text-rose-400" />
                    <span>Uninstall App</span>
                  </button>
                );
              }
              return (
                <button
                  disabled
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3 font-semibold text-slate-500 cursor-not-allowed opacity-60"
                  title={selectedEligibility.reasonMessage || 'Protected system application'}
                >
                  <Shield className="h-4 w-4 text-amber-500/50" />
                  <span>Protected App</span>
                </button>
              );
            })()}
          </div>
        </div>
      )}

      {/* Authoritative M2 Uninstall Confirmation Dialog */}
      <M2AppUninstallConfirmDialog />

      {/* Provision App Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <form
            onSubmit={handleFormSubmit}
            className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-slate-100 text-sm">Provision New Enterprise Application</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">APPLICATION NAME</label>
                <input
                  type="text"
                  placeholder="e.g. M2 Supply Chain Portal"
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">ARCHITECTURE TYPE</label>
                <select
                  value={archType}
                  onChange={(e) => setArchType(e.target.value as AppArchitectureType)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="Single Application">Single Application</option>
                  <option value="Multiple Independent Applications">Multiple Independent Applications</option>
                  <option value="Single-Tenant">Single-Tenant</option>
                  <option value="Multi-Tenant">Multi-Tenant</option>
                  <option value="Offline Application">Offline Application</option>
                  <option value="Online Application">Online Application</option>
                  <option value="Hybrid Application">Hybrid Application</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">TARGET OS PLATFORMS</label>
                <div className="flex flex-wrap gap-1.5">
                  {allOsTargets.map((target) => {
                    const isChecked = selectedTargets.includes(target);
                    return (
                      <button
                        type="button"
                        key={target}
                        onClick={() => toggleTarget(target)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-mono transition-all ${
                          isChecked
                            ? 'bg-blue-600 text-white font-bold ring-1 ring-blue-400'
                            : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {target}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">DESCRIPTION & PURPOSE</label>
                <textarea
                  rows={2}
                  placeholder="Application purpose..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Phase 7: Universal M2 Child Tracking Connector Setup */}
              <div className="rounded-xl border border-blue-500/30 bg-slate-950/90 p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-cyan-300">
                    {UNIVERSAL_CHILD_TRACKING_DISPLAY_NAME} (m2UniversalChildTrackingConnector)
                  </span>
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enableChildTracking}
                      onChange={(e) => setEnableChildTracking(e.target.checked)}
                    />
                    <span>Enable Connector</span>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 mb-1">CLASSIFICATION</label>
                    <select
                      value={appClassification}
                      onChange={(e) => setAppClassification(e.target.value as ChildAppClassification)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-[11px] text-slate-200"
                    >
                      <option value="CHILD_APP">CHILD_APP</option>
                      <option value="STANDARD_APP">STANDARD_APP</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={handleValidateEndpoint}
                      disabled={!enableChildTracking}
                      className="w-full rounded-lg border border-blue-500/40 bg-blue-600/20 px-2.5 py-1.5 text-[11px] font-semibold text-blue-300 hover:bg-blue-600/30 disabled:opacity-40 cursor-pointer"
                    >
                      Validate Tracking API
                    </button>
                  </div>
                </div>

                {enableChildTracking && (
                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 mb-1">CENTRAL M2 TRACKING ENDPOINT</label>
                    <input
                      type="text"
                      value={trackingEndpoint}
                      onChange={(e) => setTrackingEndpoint(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 font-mono text-[11px] text-cyan-300"
                    />
                  </div>
                )}

                {connValidationMsg && (
                  <p className={`text-[10px] font-mono ${connValidationMsg.valid ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {connValidationMsg.text}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg border border-slate-800 bg-slate-800/80 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 shadow-lg shadow-blue-600/30"
              >
                Provision Application
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
