import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Bot,
  CheckCircle,
  CheckCircle2,
  Clock,
  Copy,
  GitBranch,
  GitCommit,
  GitMerge,
  GitPullRequest,
  History,
  Layers,
  Lock,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Tag,
  ThumbsDown,
  ThumbsUp,
  XCircle,
} from 'lucide-react';
import {
  AiChangeAnalysisReport,
  ApprovalStatus,
  ChangeOperation,
  ChangeReleaseRecord,
  VerModuleDef,
  VersionLevel,
} from '../types';

interface EnterpriseVersionManagementViewProps {
  verModules: VerModuleDef[];
  changeReleases: ChangeReleaseRecord[];
  onExecuteChange: (
    componentId: string,
    parentId: string,
    registryId: string,
    versionLevel: VersionLevel,
    operation: ChangeOperation,
    previousVersion: string,
    newVersion: string,
    details: string
  ) => Promise<void>;
  onApproveChange: (changeId: string, approve: boolean) => Promise<void>;
  onRollbackChange: (changeId: string) => Promise<void>;
  onAiAnalyzeChange: (
    componentId: string,
    operation: ChangeOperation,
    versionLevel: VersionLevel
  ) => Promise<AiChangeAnalysisReport>;
}

export const EnterpriseVersionManagementView: React.FC<EnterpriseVersionManagementViewProps> = ({
  verModules,
  changeReleases,
  onExecuteChange,
  onApproveChange,
  onRollbackChange,
  onAiAnalyzeChange,
}) => {
  const [activeTab, setActiveTab] = useState<
    'executor' | 'modules' | 'approvals' | 'ai-analyzer' | 'history'
  >('executor');

  // Change Executor Form State
  const [componentId, setComponentId] = useState('M2-APPLICATION-SUITE');
  const [parentId, setParentId] = useState('M2-PLATFORM-KERNEL');
  const [registryId, setRegistryId] = useState('REG-APP-001');
  const [selectedVersionLevel, setSelectedVersionLevel] = useState<VersionLevel>('Application Version');
  const [selectedOperation, setSelectedOperation] = useState<ChangeOperation>('Update');
  const [previousVersion, setPreviousVersion] = useState('1.9.0');
  const [newVersion, setNewVersion] = useState('2.0.0');
  const [changeDetails, setChangeDetails] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);

  // AI Analyzer State
  const [aiAnalysisResult, setAiAnalysisResult] = useState<AiChangeAnalysisReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Handlers
  const handleExecuteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsExecuting(true);
    setStatusMessage('Initiating 9-gate update validation, snapshot creation, and signature check...');
    try {
      await onExecuteChange(
        componentId,
        parentId,
        registryId,
        selectedVersionLevel,
        selectedOperation,
        previousVersion,
        newVersion,
        changeDetails
      );
      setStatusMessage(`Change operation [${selectedOperation}] executed successfully! Global Registry synced.`);
      setChangeDetails('');
    } catch (err) {
      setStatusMessage('Change execution failed.');
    } finally {
      setIsExecuting(false);
    }
  };

  const handleApproveAction = async (changeId: string, approve: boolean) => {
    try {
      await onApproveChange(changeId, approve);
      setStatusMessage(
        `Change ${changeId} has been ${approve ? 'Approved & Deployed' : 'Rejected'}.`
      );
    } catch (err) {
      setStatusMessage('Failed to update approval status.');
    }
  };

  const handleRollbackAction = async (changeId: string) => {
    try {
      await onRollbackChange(changeId);
      setStatusMessage(`Change ${changeId} successfully rolled back to preceding rollback point.`);
    } catch (err) {
      setStatusMessage('Rollback execution failed.');
    }
  };

  const handleRunAiAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const report = await onAiAnalyzeChange(componentId, selectedOperation, selectedVersionLevel);
      setAiAnalysisResult(report);
      setStatusMessage('AI Change Analysis complete. Risk & compatibility verified.');
    } catch (err) {
      setStatusMessage('AI Analysis failed.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const pendingApprovals = changeReleases.filter((c) => c.approvalStatus === 'Pending Owner Approval');

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 text-xs font-mono font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded-md">
              CMD-013 V2.0.0
            </span>
            <span className="px-2.5 py-1 text-xs font-mono font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-md flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Registry Synchronized
            </span>
          </div>
          <h1 className="text-2xl font-bold mt-2 tracking-tight">Enterprise Update, Upgrade & Version Architecture</h1>
          <p className="text-slate-400 text-sm mt-1">
            Centralized version management, atomic change execution, AI change impact analysis & Owner Super Admin approval policy.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('approvals')}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-sm font-semibold flex items-center gap-2 shadow-md transition-colors relative"
          >
            <ShieldAlert className="w-4 h-4" /> Pending Approvals
            {pendingApprovals.length > 0 && (
              <span className="ml-1 px-2 py-0.5 text-xs bg-red-500 text-white font-bold rounded-full animate-pulse">
                {pendingApprovals.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('executor')}
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-sm font-semibold flex items-center gap-2 shadow-md transition-colors"
          >
            <GitBranch className="w-4 h-4" /> Execute Change
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>REGISTERED RELEASES</span>
            <GitCommit className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {changeReleases.length} Changes
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Active Version Level: <span className="font-semibold text-emerald-500">M2 Platform v2.0.0</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>VER SUBSYSTEM MODULES</span>
            <Layers className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            15 / 15 Operational
          </div>
          <div className="text-xs text-slate-500 mt-1">
            VER-001 through VER-015 Active
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>APPROVAL GOVERNANCE</span>
            <Lock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2 flex items-center gap-2">
            {pendingApprovals.length} Pending
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Owner Super Admin Approval Enforced
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>PRE-CHANGE PROTECTION</span>
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">
            100% Guarded
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Auto Snapshots & Rollback Points Active
          </div>
        </div>
      </div>

      {/* Status Message */}
      {statusMessage && (
        <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 text-cyan-800 dark:text-cyan-300 rounded-lg text-sm flex justify-between items-center">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-cyan-500 shrink-0" />
            <span>{statusMessage}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-xs text-cyan-600 hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('executor')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'executor'
              ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <GitBranch className="w-4 h-4" /> Change Executor (VER-001..005)
        </button>

        <button
          onClick={() => setActiveTab('modules')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'modules'
              ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Layers className="w-4 h-4" /> Subsystem Modules (VER-001..15)
        </button>

        <button
          onClick={() => setActiveTab('approvals')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'approvals'
              ? 'border-amber-500 text-amber-600 dark:text-amber-400 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <ShieldAlert className="w-4 h-4" /> Owner Approval Policy (VER-010)
        </button>

        <button
          onClick={() => setActiveTab('ai-analyzer')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'ai-analyzer'
              ? 'border-purple-500 text-purple-600 dark:text-purple-400 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4 text-purple-500" /> AI Change Analyzer (VER-012)
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'history'
              ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <History className="w-4 h-4" /> Release Audit History (VER-013)
        </button>
      </div>

      {/* TAB 1: Change Executor */}
      {activeTab === 'executor' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <GitPullRequest className="w-5 h-5 text-cyan-500" /> Execute Version Change
            </h2>
            <form onSubmit={handleExecuteSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  COMPONENT ID
                </label>
                <input
                  type="text"
                  value={componentId}
                  onChange={(e) => setComponentId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  PARENT COMPONENT ID
                </label>
                <input
                  type="text"
                  value={parentId}
                  onChange={(e) => setParentId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  GLOBAL REGISTRY ID
                </label>
                <input
                  type="text"
                  value={registryId}
                  onChange={(e) => setRegistryId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  VERSION LEVEL (11 LEVELS)
                </label>
                <select
                  value={selectedVersionLevel}
                  onChange={(e) => setSelectedVersionLevel(e.target.value as VersionLevel)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="Platform Version">Platform Version</option>
                  <option value="Application Version">Application Version</option>
                  <option value="Module Version">Module Version</option>
                  <option value="Sub-Module Version">Sub-Module Version</option>
                  <option value="Feature Version">Feature Version</option>
                  <option value="Function Version">Function Version</option>
                  <option value="Database Schema Version">Database Schema Version</option>
                  <option value="API Version">API Version</option>
                  <option value="AI Provider Version">AI Provider Version</option>
                  <option value="Theme Version">Theme Version</option>
                  <option value="Plugin Version">Plugin Version</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  CHANGE OPERATION (17 OPERATIONS)
                </label>
                <select
                  value={selectedOperation}
                  onChange={(e) => setSelectedOperation(e.target.value as ChangeOperation)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="Install">Install</option>
                  <option value="Update">Update</option>
                  <option value="Upgrade">Upgrade</option>
                  <option value="Replace">Replace</option>
                  <option value="Expand">Expand</option>
                  <option value="Reduce">Reduce</option>
                  <option value="Rename">Rename</option>
                  <option value="Move">Move</option>
                  <option value="Hide">Hide</option>
                  <option value="Unhide">Unhide</option>
                  <option value="Freeze">Freeze</option>
                  <option value="Unfreeze">Unfreeze</option>
                  <option value="Archive">Archive</option>
                  <option value="Restore">Restore</option>
                  <option value="Rollback">Rollback</option>
                  <option value="Remove">Remove</option>
                  <option value="Clone">Clone</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    PREVIOUS VERSION
                  </label>
                  <input
                    type="text"
                    value={previousVersion}
                    onChange={(e) => setPreviousVersion(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    NEW VERSION
                  </label>
                  <input
                    type="text"
                    value={newVersion}
                    onChange={(e) => setNewVersion(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  CHANGE NOTES & DETAILS
                </label>
                <textarea
                  value={changeDetails}
                  onChange={(e) => setChangeDetails(e.target.value)}
                  placeholder="e.g. Updating schema & endpoints for M2 V2.0.0 compliance..."
                  rows={2}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-xs text-emerald-800 dark:text-emerald-300 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" /> Automatic Safeguards Enforced
                </div>
                <p>
                  Pre-change snapshot & rollback point will be created automatically before execution. Global Registry will sync on completion.
                </p>
              </div>

              <button
                type="submit"
                disabled={isExecuting}
                className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-2 shadow transition-colors disabled:opacity-50"
              >
                {isExecuting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <GitBranch className="w-4 h-4" />}
                {isExecuting ? 'Validating & Executing Change...' : 'Execute Validated Change'}
              </button>
            </form>
          </div>

          {/* Active Releases Table */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <GitCommit className="w-5 h-5 text-indigo-500" /> Registered Change Releases
              </h2>
              <span className="text-xs font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded">
                {changeReleases.length} Changes Logged
              </span>
            </div>

            <div className="space-y-3">
              {changeReleases.map((chg) => (
                <div
                  key={chg.id}
                  className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-cyan-500/50 transition-colors bg-slate-50/50 dark:bg-slate-800/40 space-y-2"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                          {chg.id}
                        </span>
                        <span className="font-bold text-sm text-slate-900 dark:text-white">{chg.componentId}</span>
                        <span className="px-2 py-0.5 text-xs font-semibold rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                          {chg.operation}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Parent: <span className="font-mono text-slate-700 dark:text-slate-300">{chg.parentId}</span> | Registry:{' '}
                        <span className="font-mono text-slate-700 dark:text-slate-300">{chg.registryId}</span>
                      </p>
                    </div>

                    <div className="text-right">
                      <span
                        className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${
                          chg.status === 'Deployed'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                            : chg.status === 'Pending Approval'
                            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                            : chg.status === 'Rolled Back'
                            ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20'
                            : 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
                        }`}
                      >
                        {chg.status}
                      </span>
                      <div className="text-xs font-mono text-slate-500 mt-1">
                        {chg.previousVersion} &rarr; <span className="font-bold text-slate-700 dark:text-slate-200">{chg.newVersion}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400">{chg.details}</p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
                    <div>
                      <span className="text-slate-500">LEVEL:</span>{' '}
                      <span className="font-medium text-slate-700 dark:text-slate-300">{chg.versionLevel}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">SNAPSHOT:</span>{' '}
                      <span className="font-mono text-slate-700 dark:text-slate-300">{chg.snapshotId}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">ROLLBACK PT:</span>{' '}
                      <span className="font-mono text-slate-700 dark:text-slate-300">{chg.rollbackPointId}</span>
                    </div>
                    <div className="flex items-center justify-end">
                      {chg.status === 'Deployed' && (
                        <button
                          onClick={() => handleRollbackAction(chg.id)}
                          className="px-2.5 py-1 text-xs bg-purple-600 hover:bg-purple-500 text-white rounded flex items-center gap-1 transition-colors"
                        >
                          <RotateCcw className="w-3 h-3" /> Rollback
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Subsystem Modules (VER-001..15) */}
      {activeTab === 'modules' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-500" /> CMD-013 Version Subsystem Modules (VER-001..15)
            </h2>
            <span className="text-xs font-mono text-slate-500">15 Subsystem Modules Fully Operational</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {verModules.map((m) => (
              <div
                key={m.id}
                className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm space-y-3 hover:border-cyan-500/50 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="px-2 py-0.5 text-xs font-mono font-bold bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 rounded">
                      {m.code}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">{m.name}</h3>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    {m.status}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{m.description}</p>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs text-slate-500">
                  <span>Category: {m.category}</span>
                  <span className="font-mono">{m.lastCheckAt}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Owner Approval Policy (VER-010) */}
      {activeTab === 'approvals' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-500" /> Owner Super Admin Approval Policy (VER-010)
            </h2>
            <p className="text-xs text-slate-500">
              Pursuant to M2 Blueprint CMD-013, Platform Updates, Kernel Updates, Registry Updates, Security Updates, Database Architecture Changes, and Application Deletions strictly require explicit Owner Super Admin approval before deployment.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-500" /> Pending Owner Approvals ({pendingApprovals.length})
            </h3>

            {pendingApprovals.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
                <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto" />
                <div className="text-sm font-bold text-slate-900 dark:text-white">No Pending Approvals</div>
                <p className="text-xs text-slate-500">All critical platform update requests have been evaluated and approved.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingApprovals.map((req) => (
                  <div
                    key={req.id}
                    className="p-5 bg-white dark:bg-slate-900 border border-amber-500/30 rounded-xl shadow-sm space-y-3"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded">
                            {req.id}
                          </span>
                          <span className="font-bold text-base text-slate-900 dark:text-white">{req.componentId}</span>
                          <span className="px-2 py-0.5 text-xs font-bold rounded bg-red-500/20 text-red-600 dark:text-red-400">
                            {req.operation}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          Requested By: <span className="font-semibold text-slate-700 dark:text-slate-300">{req.executedBy}</span> | Level:{' '}
                          <span className="font-medium text-slate-700 dark:text-slate-300">{req.versionLevel}</span>
                        </p>
                      </div>

                      <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                        {req.approvalStatus}
                      </span>
                    </div>

                    <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-200 dark:border-slate-800 font-mono text-xs">
                      {req.details}
                    </p>

                    <div className="flex items-center justify-end gap-3 pt-2">
                      <button
                        onClick={() => handleApproveAction(req.id, false)}
                        className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-600 dark:text-red-400 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
                      >
                        <ThumbsDown className="w-3.5 h-3.5" /> Reject Request
                      </button>
                      <button
                        onClick={() => handleApproveAction(req.id, true)}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" /> Owner Approve & Deploy
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: AI Change Analyzer (VER-012) */}
      {activeTab === 'ai-analyzer' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-5">
          <div className="flex items-center gap-2">
            <Bot className="w-6 h-6 text-purple-500" />
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">AI Change & Impact Analyzer (VER-012)</h2>
              <p className="text-xs text-slate-500">
                Deep Gemini AI analysis for duplicate functionality detection, breaking conflict prevention, dependency impact rating, and rollback planning.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  TARGET ASSET ID
                </label>
                <input
                  type="text"
                  value={componentId}
                  onChange={(e) => setComponentId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  OPERATION
                </label>
                <select
                  value={selectedOperation}
                  onChange={(e) => setSelectedOperation(e.target.value as ChangeOperation)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white"
                >
                  <option value="Update">Update</option>
                  <option value="Upgrade">Upgrade</option>
                  <option value="Replace">Replace</option>
                  <option value="Remove">Remove</option>
                  <option value="Install">Install</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  VERSION LEVEL
                </label>
                <select
                  value={selectedVersionLevel}
                  onChange={(e) => setSelectedVersionLevel(e.target.value as VersionLevel)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white"
                >
                  <option value="Platform Version">Platform Version</option>
                  <option value="Application Version">Application Version</option>
                  <option value="Module Version">Module Version</option>
                  <option value="Database Schema Version">Database Schema Version</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleRunAiAnalysis}
              disabled={isAnalyzing}
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm font-semibold flex items-center gap-2 shadow transition-colors disabled:opacity-50"
            >
              {isAnalyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              {isAnalyzing ? 'Running Gemini Change Analysis...' : 'Run Deep AI Impact & Compatibility Analysis'}
            </button>

            {aiAnalysisResult && (
              <div className="p-5 bg-purple-500/10 border border-purple-500/30 rounded-xl space-y-4">
                <div className="flex justify-between items-center">
                  <div className="font-bold text-base text-purple-900 dark:text-purple-200 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-purple-500" /> AI Change Impact Report [{aiAnalysisResult.changeId}]
                  </div>
                  <span className="px-3 py-1 bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold rounded-full">
                    {aiAnalysisResult.predictedCompatibility}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-purple-500/20 space-y-1">
                    <span className="text-slate-500">DUPLICATE FUNCTIONALITY:</span>
                    <div className="font-bold text-slate-900 dark:text-white">
                      {aiAnalysisResult.duplicateFunctionalityDetected ? 'Detected' : 'None Detected (Unique Code Path)'}
                    </div>
                  </div>

                  <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-purple-500/20 space-y-1">
                    <span className="text-slate-500">DEPENDENCY IMPACT:</span>
                    <div className="font-bold text-slate-900 dark:text-white">{aiAnalysisResult.dependencyImpact}</div>
                  </div>

                  <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-purple-500/20 space-y-1">
                    <span className="text-slate-500">RECOMMENDED UPGRADE PATH:</span>
                    <div className="font-bold text-slate-900 dark:text-white">{aiAnalysisResult.recommendedUpgradePath}</div>
                  </div>

                  <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-purple-500/20 space-y-1">
                    <span className="text-slate-500">SUGGESTED ROLLBACK STRATEGY:</span>
                    <div className="font-bold text-slate-900 dark:text-white">{aiAnalysisResult.suggestedRollbackStrategy}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: Release History & Audit Ledger (VER-013) */}
      {activeTab === 'history' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-500" /> Immutable Release Ledger & Audit Records (VER-013)
            </h2>
            <span className="text-xs font-mono text-slate-500">{changeReleases.length} Immutable Ledger Entries</span>
          </div>

          <div className="space-y-3">
            {changeReleases.map((entry) => (
              <div
                key={entry.id}
                className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-800/40 space-y-2 text-xs"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 font-mono font-bold">
                    <span className="text-cyan-600 dark:text-cyan-400">{entry.id}</span>
                    <span className="text-slate-900 dark:text-white">{entry.componentId}</span>
                  </div>
                  <span className="font-mono text-slate-500">{entry.executedAt}</span>
                </div>

                <p className="text-slate-600 dark:text-slate-400 font-mono">{entry.details}</p>

                <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
                  <span>Audit ID: {entry.auditRecordId}</span>
                  <span>Executed By: {entry.executedBy}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
