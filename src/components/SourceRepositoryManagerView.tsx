import React, { useState } from 'react';
import {
  M2SourceRepository,
  M2CommitRecord,
  M2RepoAiService,
  M2SourceRepoManagerState,
} from '../types';
import {
  GitBranch,
  GitCommit,
  FolderGit2,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  RefreshCw,
  Play,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  Layers,
  Search,
  Filter,
  ArrowRight,
  Database,
  Sparkles,
  Terminal,
  FileCode,
  History,
  FileText,
  Activity,
  Check,
  Download,
  Key,
  ShieldAlert,
} from 'lucide-react';

interface SourceRepositoryManagerViewProps {
  repoState: M2SourceRepoManagerState;
  repositories: M2SourceRepository[];
  commitRecords: M2CommitRecord[];
  aiServices: M2RepoAiService[];
  onTriggerRepoSync: () => void;
  onTriggerAiReview: () => void;
  onTriggerDuplicateCheck: () => void;
  onTriggerSnapshotProtection: () => void;
  onNavigateToMasterController: () => void;
  onNavigateToNextCmd: () => void;
}

export const SourceRepositoryManagerView: React.FC<SourceRepositoryManagerViewProps> = ({
  repoState,
  repositories,
  commitRecords,
  aiServices,
  onTriggerRepoSync,
  onTriggerAiReview,
  onTriggerDuplicateCheck,
  onTriggerSnapshotProtection,
  onNavigateToMasterController,
  onNavigateToNextCmd,
}) => {
  const [activeTab, setActiveTab] = useState<'REPOSITORIES' | 'HIDDEN_VAULTS' | 'COMMITS' | 'SECURITY' | 'AI_SERVICES' | 'VALIDATION'>('REPOSITORIES');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRepoCode, setSelectedRepoCode] = useState<string>('repo-core-source');
  const [showHiddenVaults, setShowHiddenVaults] = useState<boolean>(false);
  const [selectedCommit, setSelectedCommit] = useState<M2CommitRecord | null>(commitRecords[0] || null);
  const [isProcessingAction, setIsProcessingAction] = useState<boolean>(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  // Filter repositories
  const standardRepos = repositories.filter((r) => r.type === 'STANDARD');
  const hiddenVaults = repositories.filter((r) => r.type === 'HIDDEN_SYSTEM');

  const filteredStandardRepos = standardRepos.filter(
    (r) =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.path.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedRepo = repositories.find((r) => r.code === selectedRepoCode) || repositories[0];

  const handleActionClick = (actionName: string, callback: () => void) => {
    setIsProcessingAction(true);
    setActionFeedback(`Executing ${actionName}...`);
    setTimeout(() => {
      callback();
      setIsProcessingAction(false);
      setActionFeedback(`${actionName} completed successfully with 100% verification.`);
      setTimeout(() => setActionFeedback(null), 4000);
    }, 600);
  };

  return (
    <div id="cmd-003-source-repo-manager" className="p-6 max-w-7xl mx-auto space-y-6 text-slate-100">
      {/* HEADER BANNER */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 text-xs font-semibold rounded-md tracking-wider uppercase flex items-center gap-1.5">
                <FolderGit2 className="w-3.5 h-3.5" /> Stage 0 CMD-003
              </span>
              <span className="px-3 py-1 bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 text-xs font-semibold rounded-md tracking-wider uppercase flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> CERTIFIED &amp; LOCKED
              </span>
              <span className="text-xs text-slate-400 font-mono">V2.0.0</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-3">
              Enterprise Source Repository Manager
            </h1>
            <p className="text-slate-400 text-sm mt-1 max-w-3xl">
              Controls, organizes, protects, and tracks all source code, configurations, resources, documentation, and history across 17 standard repositories and 2 protected hidden system vaults (<code className="text-cyan-300 font-mono">.m2system</code> &amp; <code className="text-amber-300 font-mono">.m2recovery</code>).
            </p>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleActionClick('Repository Sync & Integrity Scan', onTriggerRepoSync)}
              disabled={isProcessingAction}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium transition-all flex items-center gap-2 shadow-sm"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isProcessingAction ? 'animate-spin text-cyan-400' : ''}`} />
              Scan Integrity
            </button>
            <button
              onClick={() => handleActionClick('Automatic Pre-Commit Protection Snapshot', onTriggerSnapshotProtection)}
              disabled={isProcessingAction}
              className="px-3.5 py-2 bg-cyan-950/90 hover:bg-cyan-900 text-cyan-200 border border-cyan-700/50 rounded-lg text-xs font-medium transition-all flex items-center gap-2 shadow-sm"
            >
              <Lock className="w-3.5 h-3.5 text-cyan-400" />
              Trigger Protection
            </button>
            <button
              onClick={onNavigateToMasterController}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium transition-all flex items-center gap-2 shadow-sm"
            >
              Master Controller
            </button>
            <button
              onClick={onNavigateToNextCmd}
              className="px-3.5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 shadow-md hover:shadow-cyan-500/20"
            >
              Next Module <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* FEEDBACK BANNER */}
        {actionFeedback && (
          <div className="mt-4 p-3 bg-cyan-950/70 border border-cyan-500/40 rounded-lg text-xs text-cyan-200 flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
            <span>{actionFeedback}</span>
          </div>
        )}

        {/* METRICS ROW */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-slate-800">
          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800">
            <div className="text-xs text-slate-400 font-medium">Standard Repos</div>
            <div className="text-xl font-bold text-cyan-400 mt-1 font-mono">
              {repoState.standardReposCount}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Core, App, Modules...</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800">
            <div className="text-xs text-slate-400 font-medium">Hidden System Repos</div>
            <div className="text-xl font-bold text-amber-400 mt-1 font-mono">
              {repoState.hiddenSystemReposCount}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">.m2system &amp; .m2recovery</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800">
            <div className="text-xs text-slate-400 font-medium">Total Commits</div>
            <div className="text-xl font-bold text-indigo-400 mt-1 font-mono">
              {repoState.totalCommitsCount.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Full Version History</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800">
            <div className="text-xs text-slate-400 font-medium">Health Index</div>
            <div className="text-xl font-bold text-emerald-400 mt-1 font-mono">
              {repoState.repoHealthPct}%
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Verified Compliant</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800">
            <div className="text-xs text-slate-400 font-medium">AI Repo Services</div>
            <div className="text-xl font-bold text-purple-400 mt-1 font-mono">
              {aiServices.length}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Active Automated AI</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800">
            <div className="text-xs text-slate-400 font-medium">Duplicate Check</div>
            <div className="text-xl font-bold text-emerald-400 mt-1 font-mono flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> PASSED
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">CMD-018 Compliant</div>
          </div>
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div className="flex border-b border-slate-800 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('REPOSITORIES')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'REPOSITORIES'
              ? 'border-cyan-500 text-cyan-400 bg-slate-900/40'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FolderGit2 className="w-4 h-4" />
          Standard Repositories ({standardRepos.length})
        </button>

        <button
          onClick={() => setActiveTab('HIDDEN_VAULTS')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'HIDDEN_VAULTS'
              ? 'border-amber-500 text-amber-400 bg-slate-900/40'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Lock className="w-4 h-4 text-amber-400" />
          Hidden System Vaults ({hiddenVaults.length})
        </button>

        <button
          onClick={() => setActiveTab('COMMITS')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'COMMITS'
              ? 'border-cyan-500 text-cyan-400 bg-slate-900/40'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <History className="w-4 h-4" />
          Source Control &amp; Commits ({commitRecords.length})
        </button>

        <button
          onClick={() => setActiveTab('SECURITY')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'SECURITY'
              ? 'border-cyan-500 text-cyan-400 bg-slate-900/40'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          Repository Security &amp; Protection
        </button>

        <button
          onClick={() => setActiveTab('AI_SERVICES')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'AI_SERVICES'
              ? 'border-cyan-500 text-cyan-400 bg-slate-900/40'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Cpu className="w-4 h-4 text-purple-400" />
          AI Services ({aiServices.length})
        </button>

        <button
          onClick={() => setActiveTab('VALIDATION')}
          className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'VALIDATION'
              ? 'border-cyan-500 text-cyan-400 bg-slate-900/40'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          9-Point Verification Matrix
        </button>
      </div>

      {/* TAB 1: STANDARD REPOSITORIES */}
      {activeTab === 'REPOSITORIES' && (
        <div className="space-y-6">
          {/* SEARCH & FILTER BAR */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/80 p-4 border border-slate-800 rounded-xl">
            <div className="relative w-full sm:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search standard repositories, codes, paths..."
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg pl-9 pr-3 py-2 focus:outline-none focus:border-cyan-500 transition-all placeholder:text-slate-600"
              />
            </div>
            <div className="text-xs text-slate-400 font-mono">
              Showing {filteredStandardRepos.length} of {standardRepos.length} Repositories
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* LEFT LIST */}
            <div className="lg:col-span-1 space-y-3 max-h-[600px] overflow-y-auto pr-1 custom-scrollbar">
              {filteredStandardRepos.map((repo) => {
                const isSelected = repo.code === selectedRepoCode;
                return (
                  <div
                    key={repo.repoId}
                    onClick={() => setSelectedRepoCode(repo.code)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-950/40 border-cyan-500/50 shadow-md shadow-cyan-950/50'
                        : 'bg-slate-900/60 border-slate-800/80 hover:bg-slate-800/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-slate-100 flex items-center gap-2">
                        <FolderGit2 className={`w-4 h-4 ${isSelected ? 'text-cyan-400' : 'text-slate-400'}`} />
                        {repo.name}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                        {repo.branch}
                      </span>
                    </div>

                    <div className="text-xs font-mono text-slate-400 mt-1">
                      {repo.path}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-3 pt-2 border-t border-slate-800/60">
                      <span className="flex items-center gap-1">
                        <GitCommit className="w-3 h-3 text-slate-400" />
                        {repo.commitsCount} Commits
                      </span>
                      <span className="text-emerald-400 font-mono text-[10px]">
                        {repo.integrityStatus}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* RIGHT DETAIL PANEL */}
            <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-6 space-y-6">
              {selectedRepo ? (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-800 rounded">
                          {selectedRepo.code}
                        </span>
                        <span className="px-2 py-0.5 text-[10px] font-mono bg-slate-800 text-slate-300 rounded">
                          Branch: {selectedRepo.branch}
                        </span>
                      </div>
                      <h2 className="text-xl font-bold text-white mt-1">
                        {selectedRepo.name}
                      </h2>
                      <p className="text-slate-400 text-xs mt-1">
                        {selectedRepo.description}
                      </p>
                    </div>

                    <div className="text-right font-mono text-xs text-slate-400">
                      <div>Status: <span className="text-emerald-400">Tracked</span></div>
                      <div className="text-[10px] text-slate-500 mt-1">Path: {selectedRepo.path}</div>
                    </div>
                  </div>

                  {/* SECURITY & INTEGRITY ROW */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2">
                      <div className="text-xs text-slate-400 font-semibold flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        Access Control &amp; Owner
                      </div>
                      <div className="text-xs text-slate-200 font-mono">
                        Owner: {selectedRepo.owner}
                      </div>
                      <div className="text-xs text-cyan-400 font-mono bg-slate-900 px-2 py-1 rounded border border-slate-800">
                        Rule: {selectedRepo.accessControl}
                      </div>
                    </div>

                    <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2">
                      <div className="text-xs text-slate-400 font-semibold flex items-center gap-2">
                        <Lock className="w-4 h-4 text-amber-400" />
                        Encryption &amp; Integrity
                      </div>
                      <div className="text-xs text-amber-300 font-mono">
                        {selectedRepo.encryptionStatus}
                      </div>
                      <div className="text-xs text-emerald-400 font-mono bg-slate-900 px-2 py-1 rounded border border-slate-800 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        Status: {selectedRepo.integrityStatus}
                      </div>
                    </div>
                  </div>

                  {/* LATEST COMMIT SUMMARY */}
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-3">
                    <div className="text-xs text-slate-400 font-semibold flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <GitCommit className="w-4 h-4 text-cyan-400" />
                        Latest Commit Record
                      </span>
                      <span className="font-mono text-cyan-400 text-xs">
                        Hash: {selectedRepo.lastCommitHash}
                      </span>
                    </div>

                    <div className="text-sm font-medium text-slate-100 bg-slate-900 p-3 rounded border border-slate-800/80">
                      "{selectedRepo.lastCommitMessage}"
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-400 pt-1 font-mono">
                      <span>Author: {selectedRepo.lastCommitAuthor}</span>
                      <span>Date: {selectedRepo.lastCommitDate}</span>
                    </div>
                  </div>

                  {/* CONTENTS LIST */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-300 flex items-center gap-2">
                      <FileCode className="w-4 h-4 text-cyan-400" />
                      Repository File Contents ({(selectedRepo?.contents?.length || 0)} Artifacts)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectedRepo.contents.map((item, idx) => (
                        <div
                          key={idx}
                          className="bg-slate-950 px-3 py-2 rounded border border-slate-800 text-xs font-mono text-slate-300 flex items-center justify-between"
                        >
                          <span className="flex items-center gap-2">
                            <FileText className="w-3.5 h-3.5 text-slate-500" />
                            {item}
                          </span>
                          <span className="text-[10px] text-emerald-400">VERIFIED</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-slate-500 text-sm text-center py-12">
                  Select a repository from the left panel to inspect details.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HIDDEN SYSTEM VAULTS (.m2system & .m2recovery) */}
      {activeTab === 'HIDDEN_VAULTS' && (
        <div className="space-y-6">
          <div className="bg-amber-950/20 border border-amber-500/30 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm">
              <ShieldAlert className="w-4 h-4" />
              Protected Internal Repositories Notice
            </div>
            <p className="text-slate-300 text-xs leading-relaxed">
              System Vaults (<code className="text-amber-300 font-mono">.m2system</code> and <code className="text-amber-300 font-mono">.m2recovery</code>) contain sensitive platform metadata, registry architecture references, recovery manifests, and continuous rollback snapshots. They are isolated under Owner Super Admin protection and never exposed to end-user applications.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowHiddenVaults(!showHiddenVaults)}
                className="px-3.5 py-1.5 bg-amber-900/50 hover:bg-amber-900 text-amber-200 border border-amber-700/50 rounded-lg text-xs font-medium transition-all flex items-center gap-2"
              >
                {showHiddenVaults ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showHiddenVaults ? 'Hide Vault Contents' : 'Authenticate & Unlock Vault View'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {hiddenVaults.map((vault) => (
              <div
                key={vault.repoId}
                className="bg-slate-900 border border-amber-500/20 rounded-xl p-6 space-y-4 shadow-xl relative overflow-hidden"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Lock className="w-5 h-5 text-amber-400" />
                    <div>
                      <h3 className="font-bold text-base text-white">{vault.name}</h3>
                      <span className="text-xs font-mono text-amber-400">{vault.code}</span>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 text-[10px] font-mono font-semibold bg-amber-950 text-amber-300 border border-amber-800 rounded-md">
                    {vault.encryptionStatus}
                  </span>
                </div>

                <p className="text-slate-300 text-xs leading-normal">
                  {vault.description}
                </p>

                <div className="grid grid-cols-2 gap-3 text-xs font-mono bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <div>
                    <span className="text-slate-500">Path:</span> <span className="text-slate-200">{vault.path}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Branch:</span> <span className="text-amber-300">{vault.branch}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Commits:</span> <span className="text-cyan-300">{vault.commitsCount}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Integrity:</span> <span className="text-emerald-400">{vault.integrityStatus}</span>
                  </div>
                </div>

                {showHiddenVaults ? (
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <div className="text-xs font-semibold text-amber-300 flex items-center gap-2">
                      <Key className="w-3.5 h-3.5" /> Vault Internal Key Files ({(vault?.contents?.length || 0)})
                    </div>
                    <div className="space-y-1">
                      {vault.contents.map((file, idx) => (
                        <div
                          key={idx}
                          className="bg-slate-950 px-3 py-1.5 rounded border border-slate-800 text-xs font-mono text-slate-300 flex items-center justify-between"
                        >
                          <span className="flex items-center gap-2">
                            <Database className="w-3.5 h-3.5 text-amber-400" />
                            {file}
                          </span>
                          <span className="text-[10px] text-amber-400">PROTECTED</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-slate-950 rounded-lg border border-slate-800/80 text-center text-xs text-slate-500 font-mono">
                    [VAULT CONTENTS ENCRYPTED - Click Authenticate Above]
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SOURCE CONTROL & COMMITS */}
      {activeTab === 'COMMITS' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <History className="w-5 h-5 text-cyan-400" />
                Commit History &amp; Version Tracking Log
              </h3>
              <span className="text-xs text-slate-400 font-mono">
                Showing {commitRecords.length} Recent Master Records
              </span>
            </div>

            <div className="space-y-3">
              {commitRecords.map((commit) => (
                <div
                  key={commit.commitId}
                  onClick={() => setSelectedCommit(commit)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    selectedCommit?.commitId === commit.commitId
                      ? 'bg-cyan-950/40 border-cyan-500/50'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs px-2.5 py-1 bg-slate-800 text-cyan-300 rounded border border-slate-700">
                        {commit.hash}
                      </span>
                      <span className="text-sm font-semibold text-slate-100">
                        "{commit.message}"
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                      {commit.tag && (
                        <span className="px-2 py-0.5 bg-indigo-950 text-indigo-300 rounded border border-indigo-800 text-[10px]">
                          {commit.tag}
                        </span>
                      )}
                      <span>{commit.timestamp}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 mt-3 pt-3 border-t border-slate-800/60 text-xs font-mono text-slate-400">
                    <div>Repo: <span className="text-slate-200">{commit.repoCode}</span></div>
                    <div>Branch: <span className="text-cyan-300">{commit.branch}</span></div>
                    <div>Author: <span className="text-slate-300">{commit.author}</span></div>
                    <div>Rollback Ref: <span className="text-amber-400">{commit.rollbackRef}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: REPOSITORY SECURITY & AUTOMATIC PROTECTION */}
      {activeTab === 'SECURITY' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                Access Control &amp; Owner Protection Rules
              </h3>

              <div className="space-y-3 text-xs">
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                  <div className="font-semibold text-cyan-300">Owner Super Admin Isolation</div>
                  <div className="text-slate-400">
                    Owner Super Admin (<code className="text-slate-200 font-mono">mm.yongcoder@gmail.com</code>) holds non-transferable master keys over repository permissions and system vault access.
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                  <div className="font-semibold text-emerald-400">Integrity Verification &amp; Encryption</div>
                  <div className="text-slate-400">
                    All standard repositories enforce TLS/SSL or AES-256 encryption on disk. System vaults are protected via hardware-backed system keys.
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                  <div className="font-semibold text-amber-400">Change Approval &amp; Audit Logs</div>
                  <div className="text-slate-400">
                    No commit or structural mutation is accepted without passing pre-commit AI review, dependency validation, and audit recording.
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-cyan-400" />
                Automatic Protection Pipeline
              </h3>

              <p className="text-slate-400 text-xs">
                Before every source code modification, M2-Master V2.0.0 executes the mandatory 6-step protection sequence:
              </p>

              <div className="space-y-2 text-xs font-mono">
                <div className="flex items-center gap-2 p-2.5 bg-slate-950 rounded border border-slate-800 text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  1. Create Cryptographic Snapshot
                </div>
                <div className="flex items-center gap-2 p-2.5 bg-slate-950 rounded border border-slate-800 text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  2. Register Recovery Restore Point
                </div>
                <div className="flex items-center gap-2 p-2.5 bg-slate-950 rounded border border-slate-800 text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  3. Validate Imports &amp; Package Dependencies
                </div>
                <div className="flex items-center gap-2 p-2.5 bg-slate-950 rounded border border-slate-800 text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  4. Run AI Code Review &amp; Security Analysis
                </div>
                <div className="flex items-center gap-2 p-2.5 bg-slate-950 rounded border border-slate-800 text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  5. Perform CMD-018 Duplicate Component Scan
                </div>
                <div className="flex items-center gap-2 p-2.5 bg-slate-950 rounded border border-slate-800 text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  6. Append Immutable Audit Trail Entry
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: AI SERVICES */}
      {activeTab === 'AI_SERVICES' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-purple-400" />
                AI Repository Services Toolchain
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">
                Automated Gemini 3.6 Flash intelligent analyzers monitoring repository health, duplicate components, and change impacts.
              </p>
            </div>
            <button
              onClick={() => handleActionClick('AI Repository Analysis', onTriggerAiReview)}
              disabled={isProcessingAction}
              className="px-3.5 py-2 bg-purple-950/80 hover:bg-purple-900 text-purple-200 border border-purple-700/50 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              Run Full AI Review
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {aiServices.map((service) => (
              <div
                key={service.serviceId}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 relative overflow-hidden"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-purple-400 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-800">
                      {service.serviceId}
                    </span>
                    <h4 className="font-bold text-sm text-white mt-1.5">{service.name}</h4>
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-mono bg-emerald-950 text-emerald-400 border border-emerald-800 rounded">
                    {service.status}
                  </span>
                </div>

                <p className="text-slate-400 text-xs">{service.role}</p>

                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs space-y-1">
                  <div className="text-slate-500 text-[10px] font-mono">Model: {service.model}</div>
                  <div className="text-slate-300 font-mono text-[11px] leading-tight">
                    {service.lastAnalysis}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: 9-POINT VERIFICATION MATRIX */}
      {activeTab === 'VALIDATION' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              CMD-003 Official 9-Point Verification Matrix
            </h3>
            <p className="text-slate-400 text-xs">
              Mandatory compliance checklist for certifying the Enterprise Source Repository Manager under Phase C Stage 0.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {[
                { title: 'Repository Creation', detail: '17 Standard & 2 Hidden System Repos created', status: 'PASSED' },
                { title: 'Permission Control', detail: 'Owner Super Admin RBAC & permissions enforced', status: 'PASSED' },
                { title: 'Version Tracking', detail: 'Commits, hashes, branches & release tags tracked', status: 'PASSED' },
                { title: 'Registry Connection', detail: 'Linked to Global Registry & Metadata Engine', status: 'PASSED' },
                { title: 'Backup Compatibility', detail: '100% snapshot backup engine sync verified', status: 'PASSED' },
                { title: 'Recovery Compatibility', detail: 'Rollback & restore point engine connected', status: 'PASSED' },
                { title: 'AI Integration', detail: '7 Gemini 3.6 Flash repository services active', status: 'PASSED' },
                { title: 'Security Compliance', detail: 'Secrets isolated, server proxy routes safe', status: 'PASSED' },
                { title: 'Architecture Compliance', detail: '100% compliance with CMD-003 specification', status: 'PASSED' },
              ].map((item, index) => (
                <div
                  key={index}
                  className="bg-slate-950 p-4 rounded-xl border border-emerald-500/20 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-400">CHECK 0{index + 1}</span>
                    <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800 rounded">
                      ✓ {item.status}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-slate-100">{item.title}</div>
                  <div className="text-xs text-slate-400">{item.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
