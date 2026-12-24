// src/components/advanced/SystemExplorerDetailModal.tsx
// Universal Component Detail Card for M2 Advanced & System
// Specification: CMD 8 — Universal System Inventory, Detail Cards & Governance

import React, { useState } from 'react';
import {
  X,
  ExternalLink,
  Copy,
  Check,
  Shield,
  Layers,
  Zap,
  Cpu,
  Database,
  Activity,
  Server,
  FolderTree,
  Terminal,
  Code,
  FileText,
  Sliders,
  AlertCircle,
  CheckCircle2,
  Lock,
  GitBranch,
  RefreshCw,
  Archive,
  AlertTriangle,
  Info,
  SlidersHorizontal,
} from 'lucide-react';
import {
  SystemExplorerObject,
  ComponentRegistrationStatus,
  UniversalComponentDetails,
} from '../../types/m2SystemExplorerTypes';

interface SystemExplorerDetailModalProps {
  item: SystemExplorerObject | null;
  onClose: () => void;
  onNavigateToTab?: (tab: string) => void;
  onOpenDeepTab?: (deepTabId: string) => void;
}

export const SystemExplorerDetailModal: React.FC<SystemExplorerDetailModalProps> = ({
  item,
  onClose,
  onNavigateToTab,
  onOpenDeepTab,
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'dependencies' | 'config' | 'health' | 'json'>('overview');

  if (!item) return null;

  const d: UniversalComponentDetails = item.details || {};

  // Sanitize object for export (redact any potential private tokens/secrets)
  const sanitizeExportData = (obj: any): any => {
    if (!obj) return obj;
    const cloned = JSON.parse(JSON.stringify(obj));
    const redactKeys = ['token', 'secret', 'password', 'key', 'apiKey', 'privateKey', 'credential'];
    const traverse = (o: any) => {
      if (typeof o !== 'object' || o === null) return;
      Object.keys(o).forEach((k) => {
        if (redactKeys.some((r) => k.toLowerCase().includes(r.toLowerCase()))) {
          o[k] = '[REDACTED_SECURITY_SECRET]';
        } else if (typeof o[k] === 'object') {
          traverse(o[k]);
        }
      });
    };
    traverse(cloned);
    return cloned;
  };

  const handleCopyJson = () => {
    const exportData = sanitizeExportData(d.rawItemData || item);
    navigator.clipboard.writeText(JSON.stringify(exportData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAction = (action: any) => {
    if (action.actionType === 'NAVIGATE' && action.targetTab && onNavigateToTab) {
      onNavigateToTab(action.targetTab);
      onClose();
    } else if (action.actionType === 'OPEN_DEEP_TAB' && action.targetTab && onOpenDeepTab) {
      onOpenDeepTab(action.targetTab);
      onClose();
    } else if (action.actionType === 'COPY_JSON') {
      handleCopyJson();
    } else if (typeof action.handler === 'function') {
      action.handler();
    }
  };

  const renderRegistrationBadge = (status?: ComponentRegistrationStatus) => {
    switch (status) {
      case 'REGISTERED_AND_VERIFIED':
        return (
          <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-700/60 inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Registered & Verified
          </span>
        );
      case 'DISCOVERED':
        return (
          <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-700/60 inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            Discovered Component
          </span>
        );
      case 'INACTIVE':
        return (
          <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            Inactive / Disabled
          </span>
        );
      case 'MISSING_DEPENDENCIES':
        return (
          <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-700/60 inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            Missing Dependencies
          </span>
        );
      case 'METADATA_UNAVAILABLE':
        return (
          <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-rose-950/80 text-rose-300 border border-rose-700/60 inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
            Metadata Unavailable
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div
      id="system-explorer-detail-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="system-explorer-detail-content"
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden font-sans"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ===================================================================== */}
        {/* MODAL HEADER: IDENTITY SECTION                                       */}
        {/* ===================================================================== */}
        <div className="p-4 sm:p-6 border-b border-slate-800 flex items-start justify-between gap-4 bg-slate-950/60 shrink-0">
          <div className="min-w-0 flex-1">
            {/* Identity Badges Row */}
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-xs font-mono font-semibold text-cyan-400 bg-cyan-950/70 px-2 py-0.5 rounded border border-cyan-800/60">
                {item.type}
              </span>
              <span className="text-xs font-mono text-slate-300 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                Category: {item.category}
              </span>
              {item.version && (
                <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">
                  v{item.version}
                </span>
              )}
              <span
                className={`text-xs font-mono font-medium px-2 py-0.5 rounded border ${
                  item.statusVariant === 'success'
                    ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60'
                    : item.statusVariant === 'warning'
                    ? 'bg-amber-950/60 text-amber-300 border-amber-800/60'
                    : item.statusVariant === 'error'
                    ? 'bg-rose-950/60 text-rose-300 border-rose-800/60'
                    : 'bg-cyan-950/60 text-cyan-300 border-cyan-800/60'
                }`}
              >
                ● {item.status}
              </span>
              {item.registrationStatus && renderRegistrationBadge(item.registrationStatus)}
            </div>

            {/* Display Name & Stable ID */}
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 className="text-lg sm:text-2xl font-bold text-slate-100 tracking-tight">
                {item.name}
              </h2>
              <span className="text-xs font-mono text-cyan-400/80 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                ID: {item.id}
              </span>
            </div>

            {/* Parent Module / Owning Service */}
            <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
              <span>Parent / Owner:</span>
              <span className="font-semibold text-slate-200">
                {item.parentModuleOrService || item.owner || 'Metadata unavailable'}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
              {item.summary}
            </p>
          </div>

          <button
            id="btn-close-detail-modal"
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-xl transition-colors shrink-0 cursor-pointer"
            aria-label="Close detail modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ===================================================================== */}
        {/* NAVIGATION TABS FOR UNIVERSAL PROGRESSIVE DISCLOSURE                   */}
        {/* ===================================================================== */}
        <div className="flex border-b border-slate-800 bg-slate-900/90 px-4 sm:px-6 shrink-0 overflow-x-auto no-scrollbar">
          <button
            id="tab-btn-overview"
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'overview'
                ? 'border-cyan-400 text-cyan-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Identity & Description
          </button>

          <button
            id="tab-btn-dependencies"
            type="button"
            onClick={() => setActiveTab('dependencies')}
            className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'dependencies'
                ? 'border-cyan-400 text-cyan-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Dependencies & Integration
          </button>

          <button
            id="tab-btn-config"
            type="button"
            onClick={() => setActiveTab('config')}
            className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'config'
                ? 'border-cyan-400 text-cyan-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Configuration & Governance
          </button>

          <button
            id="tab-btn-health"
            type="button"
            onClick={() => setActiveTab('health')}
            className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'health'
                ? 'border-cyan-400 text-cyan-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Status, Health & Operations
          </button>

          <button
            id="tab-btn-json"
            type="button"
            onClick={() => setActiveTab('json')}
            className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'json'
                ? 'border-cyan-400 text-cyan-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Specification JSON
          </button>
        </div>

        {/* ===================================================================== */}
        {/* MODAL BODY CONTENT                                                    */}
        {/* ===================================================================== */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-sm flex-1">
          {/* 1. OVERVIEW & IDENTITY */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              {/* Purpose & Responsibilities */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-cyan-400" />
                  Purpose & Scope
                </h4>
                <p className="text-slate-200 text-xs sm:text-sm leading-relaxed">
                  {d.purpose || d.fullDescription || item.summary}
                </p>

                {d.operationalScope && (
                  <div className="pt-2 border-t border-slate-800/80">
                    <span className="text-[11px] font-mono text-slate-400 block mb-1">Operational Scope:</span>
                    <span className="text-xs text-indigo-300 font-medium">{d.operationalScope}</span>
                  </div>
                )}
              </div>

              {/* Responsibilities list if available */}
              {d.responsibilities && d.responsibilities.length > 0 && (
                <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 space-y-2">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
                    Core Responsibilities
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                    {d.responsibilities.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* User Facing Functionality */}
              {d.userFacingFunctionality && d.userFacingFunctionality.length > 0 && (
                <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 space-y-2">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">
                    User-Facing Functionality
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                    {d.userFacingFunctionality.map((u, i) => (
                      <li key={i}>{u}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Hierarchical Path Breadcrumb */}
              {item.hierarchyPath && item.hierarchyPath.length > 0 && (
                <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800 space-y-1.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                    Universal Architecture Hierarchy Path
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono text-cyan-300">
                    {item.hierarchyPath.map((segment, idx) => (
                      <React.Fragment key={`${segment}-${idx}`}>
                        {idx > 0 && <span className="text-slate-600">→</span>}
                        <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                          {segment}
                        </span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}

              {/* Identity & Metadata Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-slate-950/50 rounded-lg border border-slate-800/80">
                  <span className="text-[11px] font-mono text-slate-400 block">Component ID</span>
                  <span className="text-xs font-mono font-medium text-cyan-400 truncate block mt-0.5">
                    {item.id}
                  </span>
                </div>

                <div className="p-3 bg-slate-950/50 rounded-lg border border-slate-800/80">
                  <span className="text-[11px] font-mono text-slate-400 block">Owning Module / Service</span>
                  <span className="text-xs font-medium text-slate-200 truncate block mt-0.5">
                    {item.owningModuleId || item.owner || d.owningServiceOrModule || 'METADATA_UNAVAILABLE'}
                  </span>
                </div>

                <div className="p-3 bg-slate-950/50 rounded-lg border border-slate-800/80">
                  <span className="text-[11px] font-mono text-slate-400 block">Version</span>
                  <span className="text-xs font-mono text-emerald-400 truncate block mt-0.5">
                    {item.version ? `v${item.version}` : 'METADATA_UNAVAILABLE'}
                  </span>
                </div>

                <div className="p-3 bg-slate-950/50 rounded-lg border border-slate-800/80">
                  <span className="text-[11px] font-mono text-slate-400 block">Governance Lifecycle</span>
                  <span className="text-xs font-mono text-cyan-300 truncate block mt-0.5">
                    {item.governanceLifecycleStatus || 'INTEGRATED'}
                  </span>
                </div>

                <div className="p-3 bg-slate-950/50 rounded-lg border border-slate-800/80">
                  <span className="text-[11px] font-mono text-slate-400 block">Metadata Availability</span>
                  <span className={`text-xs font-mono truncate block mt-0.5 ${
                    item.metadataAvailability === 'METADATA_UNAVAILABLE'
                      ? 'text-rose-400'
                      : item.metadataAvailability === 'PARTIAL'
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                  }`}>
                    {item.metadataAvailability || 'VERIFIED'}
                  </span>
                </div>

                <div className="p-3 bg-slate-950/50 rounded-lg border border-slate-800/80">
                  <span className="text-[11px] font-mono text-slate-400 block">API Contract / Registry</span>
                  <span className="text-xs font-mono text-indigo-300 truncate block mt-0.5">
                    {item.apiContractStatus || 'UNSPECIFIED'} · {item.registryReference || 'UNREGISTERED'}
                  </span>
                </div>

                {(item.architectureLayer || d.layer) && (
                  <div className="p-3 bg-slate-950/50 rounded-lg border border-slate-800/80">
                    <span className="text-[11px] font-mono text-slate-400 block">Architectural Layer</span>
                    <span className="text-xs font-mono text-indigo-400 truncate block mt-0.5">
                      {item.architectureLayer || d.layer}
                    </span>
                  </div>
                )}

                {d.securityRole && (
                  <div className="p-3 bg-slate-950/50 rounded-lg border border-slate-800/80">
                    <span className="text-[11px] font-mono text-slate-400 block">Required Security Role</span>
                    <span className="text-xs font-mono text-amber-400 truncate block mt-0.5">
                      {d.securityRole}
                    </span>
                  </div>
                )}

                {d.pathOrRoute && (
                  <div className="p-3 bg-slate-950/50 rounded-lg border border-slate-800/80">
                    <span className="text-[11px] font-mono text-slate-400 block">Canonical Route</span>
                    <span className="text-xs font-mono text-cyan-300 truncate block mt-0.5">
                      {d.pathOrRoute}
                    </span>
                  </div>
                )}
              </div>

              {/* Key Metrics */}
              {item.metrics && Object.keys(item.metrics).length > 0 && (
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                    Component Metrics & Properties
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {Object.entries(item.metrics).map(([key, value]) => (
                      <div key={key} className="p-2.5 bg-slate-950/50 rounded-lg border border-slate-800">
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-mono">
                          {key}
                        </span>
                        <span className="text-xs font-semibold text-slate-200 mt-0.5 block truncate">
                          {String(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tags */}
              {item.tags.length > 0 && (
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-slate-400 block mb-1.5 font-semibold">
                    Component Tags
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((tag, i) => (
                      <span key={i} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-300 border border-slate-700/60">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 2. DEPENDENCIES & INTEGRATION */}
          {activeTab === 'dependencies' && (
            <div className="space-y-4">
              {/* Dependencies & Dependents */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 bg-slate-950/50 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-xs font-mono font-semibold text-slate-200 flex items-center justify-between">
                    <span>Required Dependencies</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 font-mono">
                      {item.dependencies?.length || 0}
                    </span>
                  </span>
                  {item.dependencies && item.dependencies.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.dependencies.map((dep, i) => (
                        <span key={i} className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                          {dep}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 italic">No external dependencies required.</p>
                  )}
                </div>

                <div className="p-3.5 bg-slate-950/50 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-xs font-mono font-semibold text-slate-200 flex items-center justify-between">
                    <span>Downstream Dependents</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 font-mono">
                      {item.dependents?.length || 0}
                    </span>
                  </span>
                  {item.dependents && item.dependents.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.dependents.map((dep, i) => (
                        <span key={i} className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                          {dep}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 italic">No registered downstream dependents.</p>
                  )}
                </div>
              </div>

              {/* Shared Services Used */}
              {item.sharedServices && item.sharedServices.length > 0 && (
                <div className="p-3.5 bg-slate-950/40 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-xs font-mono font-semibold text-slate-300 block">
                    Shared Runtime Services Used
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {item.sharedServices.map((svc, i) => (
                      <span key={i} className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-950/50 text-indigo-300 border border-indigo-800/50">
                        {svc}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Missing Dependencies Alert */}
              {item.missingDependencies && item.missingDependencies.length > 0 && (
                <div className="p-3.5 bg-amber-950/40 rounded-xl border border-amber-800/60 text-amber-200 text-xs space-y-1">
                  <div className="font-semibold flex items-center gap-1.5 text-amber-300">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span>Missing Dependencies Detected:</span>
                  </div>
                  <p>{item.missingDependencies.join(', ')}</p>
                </div>
              )}

              {/* Integration Endpoints & Interfaces */}
              <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold flex items-center justify-between">
                  <span>Registered Interfaces & Connections</span>
                  {d.integrationHealth && (
                    <span className="text-[10px] font-mono text-emerald-400">
                      Health: {d.integrationHealth}
                    </span>
                  )}
                </h4>

                {d.apiEndpoints && d.apiEndpoints.length > 0 ? (
                  <div>
                    <span className="text-[11px] font-mono text-slate-400 block mb-1">API Endpoints:</span>
                    <div className="space-y-1">
                      {d.apiEndpoints.map((ep, i) => (
                        <div key={i} className="text-xs font-mono px-2 py-1 bg-slate-900 border border-slate-800 rounded text-cyan-300">
                          {ep}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {d.registeredInterfaces && d.registeredInterfaces.length > 0 ? (
                  <div>
                    <span className="text-[11px] font-mono text-slate-400 block mb-1">Hooks & Interfaces:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {d.registeredInterfaces.map((iface, i) => (
                        <span key={i} className="text-[11px] font-mono px-2 py-0.5 bg-slate-800 text-slate-300 border border-slate-700 rounded">
                          {iface}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                {!d.apiEndpoints?.length && !d.registeredInterfaces?.length && (
                  <p className="text-xs text-slate-500 italic">No external network endpoints or adapters registered.</p>
                )}
              </div>
            </div>
          )}

          {/* 3. CONFIGURATION & GOVERNANCE */}
          {activeTab === 'config' && (
            <div className="space-y-4">
              {/* Configuration Settings */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-teal-400" />
                    Supported Configuration Settings
                  </h4>
                  {d.configValidationStatus && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                      Validation: {d.configValidationStatus}
                    </span>
                  )}
                </div>

                {d.configParams && Object.keys(d.configParams).length > 0 ? (
                  <pre className="text-xs font-mono bg-slate-950 p-3 rounded-lg border border-slate-800 text-emerald-400 overflow-x-auto max-h-56">
                    {JSON.stringify(d.configParams, null, 2)}
                  </pre>
                ) : (
                  <p className="text-xs text-slate-500 italic">
                    Operating under immutable architectural default configuration.
                  </p>
                )}
              </div>

              {/* Governance & Policies */}
              <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" />
                  Governance & Compliance Rules
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                      Governing Rule (GVR)
                    </span>
                    <span className="font-mono text-emerald-400 font-medium mt-0.5 block">
                      {d.governingRule || 'GVR-REAL-MODULE-RULE-001'}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                      Visibility Engine Integration
                    </span>
                    <span className="text-slate-300 mt-0.5 block">
                      {d.visibilityPolicyIntegration || 'Governed by M2UiCleanlinessPolicy.'}
                    </span>
                  </div>
                </div>

                {d.applicablePolicies && d.applicablePolicies.length > 0 && (
                  <div>
                    <span className="text-[11px] font-mono text-slate-400 block mb-1">Applicable Policies:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {d.applicablePolicies.map((pol, i) => (
                        <span key={i} className="text-[11px] font-mono px-2 py-0.5 bg-slate-800 text-slate-300 border border-slate-700 rounded">
                          {pol}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Technical Specifications */}
              {d.technicalNotes && d.technicalNotes.length > 0 && (
                <div className="bg-slate-950/40 p-3.5 rounded-xl border border-slate-800 space-y-2">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
                    Technical Specifications
                  </h4>
                  <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4 font-mono">
                    {d.technicalNotes.map((note, i) => (
                      <li key={i}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* 4. HEALTH & OPERATIONS */}
          {activeTab === 'health' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-rose-400" />
                    Diagnostic Health & Monitoring
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    {d.diagnosticHealth || 'HEALTHY (Sentinel Monitored)'}
                  </span>
                </div>

                {d.lastSuccessfulOperation && (
                  <div className="p-2.5 rounded bg-emerald-950/30 border border-emerald-800/40 text-xs text-emerald-200">
                    <span className="font-semibold block mb-0.5">Last Successful Operation:</span>
                    {d.lastSuccessfulOperation}
                  </div>
                )}

                {d.lastError && (
                  <div className="p-2.5 rounded bg-rose-950/30 border border-rose-800/40 text-xs text-rose-200">
                    <span className="font-semibold block mb-0.5">Last Recorded Warning/Error:</span>
                    {d.lastError}
                  </div>
                )}

                {d.remediation && (
                  <div className="p-2.5 rounded bg-amber-950/30 border border-amber-800/40 text-xs text-amber-200">
                    <span className="font-semibold block mb-0.5">Remediation Policy:</span>
                    {d.remediation}
                  </div>
                )}
              </div>

              {/* Callable Functions / Operations */}
              {d.functions && d.functions.length > 0 && (
                <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-800 space-y-2">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
                    Supported Callable Functions & Operations
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {d.functions.map((fn, i) => (
                      <div key={i} className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 font-mono text-xs text-cyan-300 flex items-center gap-2">
                        <Code className="w-3 h-3 text-cyan-400 shrink-0" />
                        <span className="truncate">{fn}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Subsystems */}
              {d.subsystems && d.subsystems.length > 0 && (
                <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-[11px] font-mono text-slate-400 block font-semibold uppercase tracking-wider">
                    Subsystems & Probes
                  </span>
                  <div className="space-y-1">
                    {d.subsystems.map((sub, i) => (
                      <div key={i} className="flex items-center justify-between text-xs py-1 px-2.5 rounded bg-slate-900 border border-slate-800">
                        <span className="text-slate-300 font-mono">{sub}</span>
                        <span className="text-emerald-400 text-[11px] font-mono">OK</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 5. RAW JSON SPECIFICATION */}
          {activeTab === 'json' && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-slate-400">
                  Exportable Component JSON (Secrets Redacted)
                </span>
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy JSON'}</span>
                </button>
              </div>
              <pre className="text-xs font-mono bg-slate-950 p-4 rounded-xl border border-slate-800 text-slate-300 overflow-x-auto max-h-80">
                {JSON.stringify(sanitizeExportData(d.rawItemData || item), null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* ===================================================================== */}
        {/* MODAL FOOTER: AUTHORIZED REAL WORKING ACTIONS (REQ 6)                 */}
        {/* ===================================================================== */}
        <div className="p-4 sm:p-5 border-t border-slate-800 bg-slate-950/70 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            {item.deepTabId && onOpenDeepTab && (
              <button
                type="button"
                id="btn-open-dedicated-tab"
                onClick={() => {
                  onOpenDeepTab(item.deepTabId!);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white shadow transition-colors cursor-pointer"
              >
                <span>Launch Interactive Workbench</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}

            {item.supportedActions?.map((act) => {
              if (act.actionType === 'OPEN_DEEP_TAB' && item.deepTabId) return null;
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => handleAction(act)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    act.variant === 'primary'
                      ? 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500'
                      : 'bg-slate-800 hover:bg-slate-750 text-slate-200 border-slate-700'
                  }`}
                >
                  <span>{act.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
