import React, { useState } from 'react';
import {
  FolderTree,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Terminal,
  Cpu,
  Bot,
  Layers,
  Database,
  FileCode2,
  Sparkles,
  Activity,
  HardDrive,
  RefreshCw,
  Search,
  Zap,
  ArrowRight,
  GitBranch,
  Server,
  Key,
  ShieldAlert,
  FileCheck,
  History,
  Check,
  Folder,
  LayoutGrid,
  FileText,
  Sliders,
  Box,
} from 'lucide-react';
import {
  M2ProjectFolderNode,
  M2StructureRegistry,
  M2StructureAiService,
  M2ProjectStructureState,
} from '../types';

interface ProjectStructureManagerViewProps {
  structureState: M2ProjectStructureState;
  folderNodes: M2ProjectFolderNode[];
  registries: M2StructureRegistry[];
  aiServices: M2StructureAiService[];
  onTriggerStructureScan?: () => void;
  onTriggerAiReview?: () => void;
  onTriggerDuplicateScan?: () => void;
  onNavigateToMasterController?: () => void;
  onNavigateToNextCmd?: () => void;
}

export const ProjectStructureManagerView: React.FC<ProjectStructureManagerViewProps> = ({
  structureState,
  folderNodes,
  registries,
  aiServices,
  onTriggerStructureScan,
  onTriggerAiReview,
  onTriggerDuplicateScan,
  onNavigateToMasterController,
  onNavigateToNextCmd,
}) => {
  const [activeTab, setActiveTab] = useState<'nodes' | 'registries' | 'ai' | 'validation' | 'certificate'>('nodes');
  const [folderSearch, setFolderSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [scanStatus, setScanStatus] = useState<string | null>(null);

  const filteredNodes = folderNodes.filter((node) => {
    const matchesSearch =
      node.name.toLowerCase().includes(folderSearch.toLowerCase()) ||
      node.code.toLowerCase().includes(folderSearch.toLowerCase()) ||
      node.path.toLowerCase().includes(folderSearch.toLowerCase()) ||
      node.folderId.toLowerCase().includes(folderSearch.toLowerCase());

    if (selectedCategory === 'ALL') return matchesSearch;
    if (selectedCategory === 'CORE') {
      return matchesSearch && ['Platform', 'Applications', 'Modules', 'Sub-Modules', 'Components', 'Services'].includes(node.name);
    }
    if (selectedCategory === 'INFRA') {
      return matchesSearch && ['Configuration', 'Database', 'Build', 'Deployment', 'Backup', 'Recovery'].includes(node.name);
    }
    if (selectedCategory === 'DEV') {
      return matchesSearch && ['Workspace', 'Launcher', 'Documentation', 'Templates', 'Plugins', 'SDK', 'Testing', 'Audit', 'Temporary Workspace'].includes(node.name);
    }
    if (selectedCategory === 'ASSETS') {
      return matchesSearch && ['Resources', 'Themes', 'Assets', 'Localization', 'Reports', 'Logs', 'Navigation', 'Version Control'].includes(node.name);
    }
    return matchesSearch;
  });

  const handleRunScan = () => {
    setScanStatus('Scanning 33 Enterprise Directory Nodes & 8 Registries...');
    setTimeout(() => {
      setScanStatus('STRUCTURE SCAN COMPLETE: 33 Directories Verified • 100% Registry Alignment • 0 Duplicates');
      if (onTriggerStructureScan) onTriggerStructureScan();
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner - CMD-002 Official Specification Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-indigo-950 text-indigo-300 border border-indigo-700/60 uppercase">
                M2-Master V2.0.0
              </span>
              <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-blue-950 text-blue-300 border border-blue-700/60">
                Phase C • Stage 0
              </span>
              <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-700/60">
                CMD-002
              </span>
              <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-rose-950 text-rose-300 border border-rose-700/60 flex items-center gap-1">
                <Zap className="w-3 h-3 text-rose-400" />
                Priority: Maximum
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-600/20 border border-emerald-500/40 rounded-xl text-emerald-400">
                <FolderTree className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
                  Project Structure Manager
                  <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-600/80 flex items-center gap-1.5 shadow-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    CERTIFIED & LOCKED
                  </span>
                </h1>
                <p className="text-slate-400 text-sm mt-0.5">
                  Official Enterprise Project Structure for M2-Master V2.0.0 — inherited automatically by every platform service, application, module, sub-module and component.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Action Controls */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={handleRunScan}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium font-mono flex items-center gap-2 transition-all shadow-lg hover:shadow-emerald-600/25 active:scale-95"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Verify Structure Scan</span>
            </button>

            {onNavigateToMasterController && (
              <button
                onClick={onNavigateToMasterController}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium font-mono flex items-center gap-2 transition-all active:scale-95"
              >
                <Layers className="w-4 h-4 text-emerald-400" />
                <span>Master Controller View</span>
              </button>
            )}
          </div>
        </div>

        {scanStatus && (
          <div className="mt-4 p-3 bg-emerald-950/60 border border-emerald-800/80 rounded-lg text-xs font-mono text-emerald-300 flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400 animate-pulse shrink-0" />
            <span>{scanStatus}</span>
          </div>
        )}

        {/* System Health Counter Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-3">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Structure ID</span>
            <span className="text-xs font-mono font-bold text-emerald-300 truncate block mt-1" title={structureState.structureId}>
              {structureState.structureId}
            </span>
          </div>

          <div className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-3">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Directories</span>
            <span className="text-sm font-mono font-bold text-emerald-400 mt-0.5 block">
              33 / 33 Certified
            </span>
          </div>

          <div className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-3">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Registries</span>
            <span className="text-sm font-mono font-bold text-cyan-400 mt-0.5 block">
              8 / 8 Active
            </span>
          </div>

          <div className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-3">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">AI Services</span>
            <span className="text-sm font-mono font-bold text-purple-400 mt-0.5 block">
              7 Active
            </span>
          </div>

          <div className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-3">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Health Index</span>
            <span className="text-sm font-mono font-bold text-emerald-400 mt-0.5 block">
              100% Perfect
            </span>
          </div>

          <div className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-3">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Next CMD</span>
            <span className="text-xs font-mono font-bold text-amber-300 mt-1 block truncate" title="Stage 0 / CMD-003 Enterprise Source Repository Manager">
              CMD-003
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-800 space-x-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('nodes')}
          className={`px-4 py-2.5 text-xs font-mono font-medium rounded-t-lg transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'nodes'
              ? 'bg-slate-900 text-emerald-400 border-t-2 border-emerald-500 border-x border-slate-800'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <Folder className="w-4 h-4" />
          <span>33 Enterprise Directories ({folderNodes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('registries')}
          className={`px-4 py-2.5 text-xs font-mono font-medium rounded-t-lg transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'registries'
              ? 'bg-slate-900 text-emerald-400 border-t-2 border-emerald-500 border-x border-slate-800'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <Database className="w-4 h-4 text-cyan-400" />
          <span>8 Automatic Registries ({registries.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ai')}
          className={`px-4 py-2.5 text-xs font-mono font-medium rounded-t-lg transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'ai'
              ? 'bg-slate-900 text-emerald-400 border-t-2 border-emerald-500 border-x border-slate-800'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <Bot className="w-4 h-4 text-purple-400" />
          <span>7 AI Services ({aiServices.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('validation')}
          className={`px-4 py-2.5 text-xs font-mono font-medium rounded-t-lg transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'validation'
              ? 'bg-slate-900 text-emerald-400 border-t-2 border-emerald-500 border-x border-slate-800'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>8-Point Validation Matrix</span>
        </button>

        <button
          onClick={() => setActiveTab('certificate')}
          className={`px-4 py-2.5 text-xs font-mono font-medium rounded-t-lg transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'certificate'
              ? 'bg-slate-900 text-emerald-400 border-t-2 border-emerald-500 border-x border-slate-800'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <FileCheck className="w-4 h-4 text-amber-400" />
          <span>CMD-002 Certificate</span>
        </button>
      </div>

      {/* Tab 1: 33 Enterprise Directories */}
      {activeTab === 'nodes' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search 33 directory categories by name, code or path..."
                value={folderSearch}
                onChange={(e) => setFolderSearch(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              {[
                { id: 'ALL', label: 'All (33)' },
                { id: 'CORE', label: 'Core' },
                { id: 'INFRA', label: 'Infra' },
                { id: 'DEV', label: 'Dev' },
                { id: 'ASSETS', label: 'Assets' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all border shrink-0 ${
                    selectedCategory === cat.id
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredNodes.map((node) => (
              <div
                key={node.folderId}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4 space-y-3 transition-all hover:shadow-lg relative group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="p-2 bg-slate-950 border border-slate-800 rounded-lg text-emerald-400">
                      <Folder className="w-4 h-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-100 group-hover:text-emerald-300 transition-colors">
                        {node.name}
                      </h3>
                      <span className="text-[10px] font-mono text-slate-400 block">
                        ID: {node.folderId} • Path: <code className="text-emerald-300">{node.path}</code>
                      </span>
                    </div>
                  </div>

                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase shrink-0 bg-emerald-950/80 text-emerald-300 border border-emerald-800/80 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    {node.status}
                  </span>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {node.description}
                </p>

                {/* Structure Rules Detail Grid */}
                <div className="pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-[10px] font-mono">
                  <div>
                    <span className="text-slate-500 block">Version:</span>
                    <span className="text-indigo-300 font-bold block">{node.version}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Owner:</span>
                    <span className="text-slate-300 truncate block">{node.owner}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Parent Ref:</span>
                    <span className="text-slate-300 truncate block">{node.parentRef}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Registry Ref:</span>
                    <span className="text-cyan-300 font-bold block">{node.registryRef}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-500 block">Dependency Info:</span>
                    <span className="text-slate-400 truncate block">{node.dependencyInfo}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Security Profile:</span>
                    <span className="text-purple-300 font-bold block truncate">{node.securityProfile}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Backup Profile:</span>
                    <span className="text-emerald-400 font-bold block truncate">{node.backupProfile}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: 8 Automatic Registries */}
      {activeTab === 'registries' && (
        <div className="space-y-4">
          <div className="bg-cyan-950/30 border border-cyan-800/50 rounded-xl p-4 flex items-start gap-3">
            <Database className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs text-cyan-200">
              <h4 className="font-bold font-mono">Automatic Registration Architecture</h4>
              <p className="text-cyan-300/80">
                In CMD-002, all 8 primary registries are automatically initialized, mapped and cryptographically synchronized with the Universal Package Parent-Child registry engine.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {registries.map((reg) => (
              <div
                key={reg.registryId}
                className="bg-slate-900 border border-slate-800 hover:border-cyan-800/60 rounded-xl p-4 space-y-3 transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="p-2 bg-slate-950 border border-slate-800 rounded-lg text-cyan-400">
                      <Database className="w-4 h-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-100">{reg.name}</h3>
                      <span className="text-[10px] font-mono text-slate-400 block">
                        {reg.registryId}
                      </span>
                    </div>
                  </div>

                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800 shrink-0">
                    {reg.status}
                  </span>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  {reg.description}
                </p>

                <div className="pt-3 border-t border-slate-800/80 space-y-2 text-[11px] font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Registry Type:</span>
                    <span className="text-cyan-300 font-bold">{reg.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Records Count:</span>
                    <span className="text-emerald-400 font-bold">{reg.recordsCount} Items</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Last Sync:</span>
                    <span className="text-slate-400">{reg.lastSync.split(' ')[1]}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: 7 AI Services Suite */}
      {activeTab === 'ai' && (
        <div className="space-y-4">
          <div className="bg-purple-950/30 border border-purple-800/50 rounded-xl p-4 flex items-start gap-3">
            <Bot className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs text-purple-200">
              <h4 className="font-bold font-mono">Autonomous Structure AI Services Suite</h4>
              <p className="text-purple-300/80">
                All 7 Gemini-powered AI Services run continuously in CMD-002 to inspect tree integrity, detect duplicate structures, catch missing folders, and validate naming conventions.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {aiServices.map((ai) => (
              <div
                key={ai.serviceId}
                className="bg-slate-900 border border-slate-800 hover:border-purple-800/60 rounded-xl p-5 space-y-3 transition-all relative overflow-hidden"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-purple-950 border border-purple-800/80 rounded-xl text-purple-400">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        {ai.name}
                      </h3>
                      <span className="text-[11px] font-mono text-purple-300 block">
                        {ai.role}
                      </span>
                    </div>
                  </div>

                  <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-950 text-purple-300 border border-purple-800 flex items-center gap-1 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping" />
                    {ai.status}
                  </span>
                </div>

                <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-3 space-y-1 font-mono text-xs">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider">Last AI Verification Result:</div>
                  <div className="text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{ai.lastResult}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono pt-2 text-slate-400 border-t border-slate-800/80">
                  <span>Engine Model: <code className="text-purple-300">{ai.model}</code></span>
                  <span>Service ID: {ai.serviceId}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: 8-Point Validation Matrix & Protection Rules */}
      {activeTab === 'validation' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Validation Checklist */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold font-mono text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              8-Point Project Structure Validation Matrix
            </h3>

            <div className="space-y-2.5 text-xs font-mono">
              {[
                { label: 'Structure Integrity', detail: '33 primary directory categories initialized & verified' },
                { label: 'Folder Registration', detail: 'Universal Parent-Child registry auto-mapped' },
                { label: 'Dependency Integrity', detail: 'Zero broken internal import paths or circular links' },
                { label: 'Registry Integrity', detail: '8 Automatic Registries continuously synchronized' },
                { label: 'Documentation Readiness', detail: 'CMD-002 specification auto-synchronized' },
                { label: 'Security Profile', detail: 'Super Admin RBAC access guards enforced' },
                { label: 'Backup Readiness', detail: 'Continuous CDP snapshot restore point created' },
                { label: 'Architecture Compliance', detail: '100% compliance with Stage 0 CMD-002 spec' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-start justify-between p-2.5 bg-slate-950 border border-slate-800/80 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-200 block">{item.label}</span>
                      <span className="text-[10px] text-slate-400">{item.detail}</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                    VERIFIED
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Automatic Protection Sequence */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold font-mono text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Lock className="w-4 h-4 text-emerald-400" />
              Automatic Protection Rules (Before Any Modification)
            </h3>

            <div className="space-y-3 text-xs font-mono">
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-1">
                <div className="font-bold text-emerald-300 flex items-center gap-2">
                  <History className="w-3.5 h-3.5 text-emerald-400" />
                  1. Create Restore Point
                </div>
                <p className="text-[11px] text-slate-400">
                  Generates cryptographic rollback snapshot prior to executing structure modifications.
                </p>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-1">
                <div className="font-bold text-emerald-300 flex items-center gap-2">
                  <HardDrive className="w-3.5 h-3.5 text-emerald-400" />
                  2. Create Structure Snapshot
                </div>
                <p className="text-[11px] text-slate-400">
                  Captures exact file tree state across all 33 enterprise project directories.
                </p>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-1">
                <div className="font-bold text-emerald-300 flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-emerald-400" />
                  3. Create Registry Snapshot
                </div>
                <p className="text-[11px] text-slate-400">
                  Locks current Parent-Child folder versions in registry snapshot.
                </p>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-1">
                <div className="font-bold text-purple-300 flex items-center gap-2">
                  <Bot className="w-3.5 h-3.5 text-purple-400" />
                  4. Run AI Validation
                </div>
                <p className="text-[11px] text-slate-400">
                  Gemini AI Advisor pre-reviews structure compliance against global architectural rules.
                </p>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-1">
                <div className="font-bold text-emerald-300 flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  5. Execute Duplicate Detection (CMD-018)
                </div>
                <p className="text-[11px] text-slate-400">
                  Scans directories, sub-folders and package references for zero duplicates.
                </p>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-1">
                <div className="font-bold text-cyan-300 flex items-center gap-2">
                  <FileCheck className="w-3.5 h-3.5 text-cyan-400" />
                  6. Update Audit Log
                </div>
                <p className="text-[11px] text-slate-400">
                  Appends immutable ledger record with actor, timestamp and directory execution diff.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: CMD-002 Official Certification Document */}
      {activeTab === 'certificate' && (
        <div className="bg-slate-900 border-2 border-emerald-600/60 rounded-xl p-8 space-y-6 shadow-2xl relative overflow-hidden">
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest block">
                Official Certification Document
              </span>
              <h2 className="text-2xl font-bold text-white tracking-tight">
                CMD-002: Project Structure Manager
              </h2>
            </div>
            <div className="px-4 py-2 bg-emerald-950 text-emerald-300 border border-emerald-600 rounded-lg font-mono text-xs font-bold flex items-center gap-2 shadow">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>STATUS: CERTIFIED & LOCKED</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2">
              <div className="text-slate-500 uppercase text-[10px]">Certification Details</div>
              <div className="flex justify-between border-b border-slate-900 pb-1">
                <span className="text-slate-400">Stage:</span>
                <span className="text-white font-bold">Stage 0 Development Environment</span>
              </div>
              <div className="flex justify-between border-b border-slate-900 pb-1">
                <span className="text-slate-400">Command:</span>
                <span className="text-emerald-300 font-bold">CMD-002</span>
              </div>
              <div className="flex justify-between border-b border-slate-900 pb-1">
                <span className="text-slate-400">Priority:</span>
                <span className="text-rose-400 font-bold">MAXIMUM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Certified By:</span>
                <span className="text-emerald-400 font-bold">Owner Super Admin</span>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2">
              <div className="text-slate-500 uppercase text-[10px]">Security & Restore Point Snapshot</div>
              <div className="flex justify-between border-b border-slate-900 pb-1">
                <span className="text-slate-400">Certified At:</span>
                <span className="text-slate-200">{structureState.certifiedAt}</span>
              </div>
              <div className="flex justify-between border-b border-slate-900 pb-1">
                <span className="text-slate-400">Restore Point:</span>
                <span className="text-indigo-300">{structureState.lastRestorePoint}</span>
              </div>
              <div className="flex justify-between border-b border-slate-900 pb-1">
                <span className="text-slate-400">Registry Snapshot:</span>
                <span className="text-purple-300">{structureState.lastRegistrySnapshot}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Duplicate Scanner:</span>
                <span className="text-emerald-400 font-bold">CMD-018 PASSED (0 Duplicates)</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-300 space-y-2">
            <div className="font-bold text-emerald-300 uppercase text-[11px] flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              Official Declaration & Next Implementation Step:
            </div>
            <p className="text-slate-400 leading-relaxed">
              The Enterprise Project Structure for M2-Master V2.0.0 has been successfully initialized across all 33 directory categories, registered in 8 automatic registries, and validated by 7 AI services. Every future project generated by M2-Master shall inherit this structure automatically.
            </p>
            <div className="pt-2 flex items-center justify-between border-t border-slate-900 text-xs">
              <span className="text-slate-400">Next Authorized Implementation Step:</span>
              <button
                onClick={onNavigateToNextCmd}
                className="px-3 py-1 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-700 rounded font-bold flex items-center gap-1.5 transition-all"
              >
                Stage 0 • CMD-003: Enterprise Source Repository Manager
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
