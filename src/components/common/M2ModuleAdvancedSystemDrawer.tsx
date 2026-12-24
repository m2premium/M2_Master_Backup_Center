// src/components/common/M2ModuleAdvancedSystemDrawer.tsx
// =========================================================================
// M2 SINGLE CMD — GLOBAL USEFUL-CONTENT & ADVANCED-SYSTEM RULE
// Standardized Module "Advanced & System" Presentation Drawer
//
// Governed by Global Architectural Rule:
// 1. Keeps main module view clean, user-focused, and action-oriented.
// 2. Organizes all secondary, technical, verbose, diagnostic, registry,
//    developer, and configuration details into this accessible drawer.
// 3. Identical structure across every M2 module with module-specific data.
// 4. Zero information loss. Zero functionality loss.
// =========================================================================

import React, { useState, useEffect } from 'react';
import {
  Settings2,
  X,
  Shield,
  Cpu,
  Layers,
  Activity,
  Terminal,
  Search,
  ExternalLink,
  Copy,
  Check,
  Code2,
  Key,
  Database,
  Sliders,
  Sparkles,
  Lock,
} from 'lucide-react';
import {
  m2ModuleAdvancedSystemService,
  AdvancedSystemState,
  AdvancedSystemSection,
} from '../../services/m2ModuleAdvancedSystemService';
import { BACK_PRIORITY, useM2BackLayer } from '../../hooks/useM2BackHandler';

export const M2ModuleAdvancedSystemDrawer: React.FC = () => {
  const [state, setState] = useState<AdvancedSystemState>(() =>
    m2ModuleAdvancedSystemService.getState()
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const unsub = m2ModuleAdvancedSystemService.subscribe((s) => {
      setState(s);
    });
    return unsub;
  }, []);

  useM2BackLayer(Boolean(state.isOpen && state.moduleData), {
    id: 'm2-advanced-system-drawer',
    priority: BACK_PRIORITY.MODAL,
    label: 'Module Advanced & System Drawer',
    handler: () => {
      m2ModuleAdvancedSystemService.close();
      return true;
    },
  });

  if (!state.isOpen || !state.moduleData) return null;

  const data = state.moduleData;
  const filter = state.searchFilter.toLowerCase().trim();

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCopyFullJson = () => {
    const jsonStr = JSON.stringify(data, null, 2);
    handleCopy(jsonStr, 'full_json');
  };

  const handleOpenGlobalCenter = () => {
    m2ModuleAdvancedSystemService.navigateToGlobalAdvancedCenter(data.moduleName);
  };

  const tabs: Array<{ id: AdvancedSystemSection; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Identity & Registry', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'technical', label: 'Technical & APIs', icon: <Cpu className="w-3.5 h-3.5" /> },
    { id: 'security', label: 'Security & RBAC', icon: <Shield className="w-3.5 h-3.5" /> },
    { id: 'diagnostics', label: 'Diagnostics & Health', icon: <Activity className="w-3.5 h-3.5" /> },
    { id: 'commands', label: 'Commands & Functions', icon: <Terminal className="w-3.5 h-3.5" /> },
  ];

  if (data.customTechnicalItems && Object.keys(data.customTechnicalItems).length > 0) {
    tabs.push({ id: 'custom', label: 'Module Technical Data', icon: <Sliders className="w-3.5 h-3.5" /> });
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-2 sm:p-4 animate-fadeIn"
      role="dialog"
      aria-label={`${data.moduleName} Advanced & System`}
    >
      <div className="bg-slate-950 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden font-sans">
        {/* Top Header */}
        <div className="p-3.5 sm:p-4 border-b border-slate-800 bg-slate-900/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 shrink-0 shadow-sm">
              <Settings2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-white tracking-tight truncate">
                  {data.moduleName}
                </h3>
                <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-cyan-300 font-mono text-[10px] font-bold">
                  {data.moduleId}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-400 font-mono text-[10px]">
                  v{data.version}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 font-mono text-[10px]">
                  {data.status}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono truncate mt-0.5">
                M2 Universal Advanced & System Information Architecture
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={handleOpenGlobalCenter}
              className="px-2.5 py-1.5 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 hover:text-white border border-cyan-600/40 text-xs font-mono font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
              title="Open full platform explorer in Advanced & System Center"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Global Advanced Center</span>
            </button>
            <button
              type="button"
              onClick={handleCopyFullJson}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700 text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer"
              title="Copy complete module technical specification as JSON"
            >
              {copiedKey === 'full_json' ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedKey === 'full_json' ? 'Copied' : 'JSON'}</span>
            </button>
            <button
              type="button"
              onClick={() => m2ModuleAdvancedSystemService.close()}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-white border border-slate-700 transition-colors cursor-pointer"
              title="Close Advanced & System"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Section Tabs & Search Filter Bar */}
        <div className="px-3.5 py-2 border-b border-slate-800/80 bg-slate-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          {/* Tab Navigation */}
          <div className="flex items-center gap-1 overflow-x-auto custom-scrollbar text-xs font-mono">
            {tabs.map((tab) => {
              const isActive = state.activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => m2ModuleAdvancedSystemService.setSection(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search inside technical drawer */}
          <div className="relative sm:w-56 shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={state.searchFilter}
              onChange={(e) => m2ModuleAdvancedSystemService.setSearchFilter(e.target.value)}
              placeholder="Search technical properties..."
              className="w-full pl-8 pr-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {/* Body Content Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4 max-h-[62vh] font-mono text-xs">
          {/* TAB 1: OVERVIEW & REGISTRY */}
          {state.activeSection === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
                    CANONICAL MODULE ID
                  </div>
                  <div className="text-cyan-300 font-bold text-sm">{data.moduleId}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
                    REGISTRATION SEQUENCE
                  </div>
                  <div className="text-amber-300 font-bold text-sm">
                    Sequence #{data.sequenceNumber ?? 'N/A'}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
                    AUTHORITATIVE TIER
                  </div>
                  <div className="text-emerald-300 font-bold text-sm">{data.tier}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
                    REGISTERED TIMESTAMP
                  </div>
                  <div className="text-slate-300 text-xs truncate">{data.registeredAt}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
                    AUTHOR / OWNER
                  </div>
                  <div className="text-slate-300 text-xs truncate">{data.author}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
                    NAVIGATION GROUP & TAB
                  </div>
                  <div className="text-indigo-300 text-xs truncate">
                    {data.category} • [{data.targetTab}]
                  </div>
                </div>
              </div>

              {/* SHA256 Checksum Card */}
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                    MODULE INTEGRITY CHECKSUM (SHA-256)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(data.checksumSha256 || '', 'sha')}
                    className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === 'sha' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'sha' ? 'Copied' : 'Copy Hash'}</span>
                  </button>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800 text-[11px] text-emerald-400 font-mono break-all select-all">
                  {data.checksumSha256}
                </div>
              </div>

              {/* Governing Rule */}
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                  GOVERNING ARCHITECTURAL RULE
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800 text-cyan-300 font-mono text-xs">
                  {data.governingRule}
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
                  {data.description}
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: TECHNICAL & APIS */}
          {state.activeSection === 'technical' && (
            <div className="space-y-4">
              {/* API Endpoints */}
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider flex items-center justify-between">
                  <span>REGISTERED API ENDPOINTS</span>
                  <span className="text-cyan-400 font-normal">{data.apiEndpoints.length} endpoints</span>
                </div>
                <div className="space-y-1.5">
                  {data.apiEndpoints.map((ep, i) => (
                    <div
                      key={i}
                      className="p-2 rounded bg-slate-950 border border-slate-800 text-cyan-300 flex items-center justify-between"
                    >
                      <span className="truncate">{ep}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                        ACTIVE PROXY
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dependencies */}
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider flex items-center justify-between">
                  <span>MODULE DEPENDENCIES & KERNEL SUBSYSTEMS</span>
                  <span className="text-amber-400 font-normal">{data.dependencies.length} deps</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {data.dependencies.map((dep, i) => (
                    <div
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 text-xs flex items-center gap-1.5"
                    >
                      <Code2 className="w-3 h-3 text-indigo-400" />
                      <span>{dep}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Provided Hooks */}
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                  EXPORTED SYSTEM HOOKS
                </div>
                <div className="flex flex-wrap gap-2">
                  {data.providesHooks.map((h, i) => (
                    <div
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-emerald-300 text-xs font-mono"
                    >
                      {h}()
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SECURITY & RBAC */}
          {state.activeSection === 'security' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">REQUIRED ROLE</div>
                  <div className="text-amber-300 font-bold text-sm flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-amber-400" />
                    <span>{data.permissions.requiredRole}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">MINIMUM SECURITY TIER</div>
                  <div className="text-cyan-300 font-bold text-sm">Tier {data.permissions.minTier}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">ZERO-TRUST ENFORCEMENT</div>
                  <div className="text-emerald-300 font-bold text-sm flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{data.permissions.zeroTrustEnforced ? 'STRICT ENABLED' : 'PERMISSIVE'}</span>
                  </div>
                </div>
              </div>

              {/* Permissions list */}
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                  GRANTED CAPABILITIES & RBAC PERMISSIONS
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {data.permissions.grantedPermissions.map((perm, i) => (
                    <div
                      key={i}
                      className="p-2 rounded bg-slate-950 border border-slate-800 text-slate-200 text-xs flex items-center justify-between"
                    >
                      <span className="text-emerald-300 font-bold">{perm}</span>
                      <span className="text-[10px] text-slate-500">RBAC_VERIFIED</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: DIAGNOSTICS & TELEMETRY */}
          {state.activeSection === 'diagnostics' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">HEALTH STATE</div>
                  <div
                    className={`font-bold text-sm flex items-center gap-1.5 ${
                      data.diagnostics.healthState === 'HEALTHY'
                        ? 'text-emerald-400'
                        : data.diagnostics.healthState === 'DEGRADED'
                        ? 'text-amber-400'
                        : 'text-rose-400'
                    }`}
                  >
                    <Activity className="w-4 h-4" />
                    <span>{data.diagnostics.healthState}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">CRASH ISOLATION</div>
                  <div className="text-cyan-300 font-bold text-sm">
                    {data.diagnostics.crashIsolationActive ? 'ISOLATED RUNTIME' : 'SHARED'}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">HEARTBEAT POLLER</div>
                  <div className="text-slate-200 font-bold text-sm">
                    {data.diagnostics.heartbeatIntervalSec}s interval
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">TELEMETRY STREAM</div>
                  <div className="text-emerald-300 font-bold text-sm">
                    {data.diagnostics.telemetryEnabled ? 'ACTIVE STREAM' : 'PAUSED'}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                  FAULT-TOLERANCE & CRASH RECOVERY POLICY
                </div>
                <div className="p-2.5 rounded bg-slate-950 border border-slate-800 text-[11px] text-slate-300 space-y-1">
                  <div>
                    • <strong>Isolation Boundary:</strong> Failures in this module runtime do not propagate to healthy modules.
                  </div>
                  <div>
                    • <strong>Circuit Breaker:</strong> AI & quota failures degrade gracefully to local offline queue.
                  </div>
                  <div>
                    • <strong>State Machine:</strong> Monitored under M2 Authoritative Module Registry lifecycle.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: COMMANDS & FUNCTIONS */}
          {state.activeSection === 'commands' && (
            <div className="space-y-4">
              {data.ownedCmds.length === 0 ? (
                <div className="p-6 text-center text-slate-500">
                  No explicit CMD definitions registered.
                </div>
              ) : (
                data.ownedCmds.map((cmd) => (
                  <div
                    key={cmd.cmdId}
                    className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Terminal className="w-4 h-4 text-cyan-400" />
                        <span className="font-bold text-slate-100">{cmd.cmdName}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 text-[10px] font-bold">
                        {cmd.cmdId}
                      </span>
                    </div>

                    <div className="space-y-2 pt-1">
                      {cmd.sections.map((sec) => (
                        <div
                          key={sec.sectionId}
                          className="p-2.5 rounded bg-slate-950 border border-slate-800/80 space-y-1.5"
                        >
                          <div className="text-slate-300 font-bold text-[11px]">
                            {sec.sectionName}
                          </div>
                          {sec.functions.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {sec.functions.map((fn, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-0.5 rounded bg-slate-900 text-emerald-300 border border-slate-800 text-[10px]"
                                >
                                  {fn}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 6: CUSTOM MODULE DATA */}
          {state.activeSection === 'custom' && data.customTechnicalItems && (
            <div className="space-y-3">
              <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                MODULE-SPECIFIC TECHNICAL PROPERTIES & PARAMETERS
              </div>
              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-cyan-300 overflow-x-auto text-[11px] font-mono leading-relaxed">
                  {JSON.stringify(data.customTechnicalItems, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>M2 AI Master • Global Useful Content & Advanced System Layer</span>
          </span>
          <button
            type="button"
            onClick={() => m2ModuleAdvancedSystemService.close()}
            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
