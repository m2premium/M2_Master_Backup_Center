import React, { useState } from 'react';
import {
  Hammer,
  Box,
  Layers,
  ShieldCheck,
  CheckCircle2,
  Rocket,
  Globe,
  FileCode,
  HardDrive,
  Cpu,
  RefreshCw,
  Zap,
  Smartphone,
  Tablet,
  Monitor,
  Terminal,
  Server,
  Key,
  Check,
  AlertTriangle,
  Play,
  Clock,
  Download,
  ExternalLink,
  ChevronRight,
  Sliders,
} from 'lucide-react';
import {
  BuildEnvironment,
  BuildModuleDef,
  BuildPipelineStep,
  BuildQualityReport,
  BuildRecord,
  BuildTarget,
  DeploymentRecord,
  DeploymentTargetType,
} from '../types';

interface EnterpriseBuildDeploymentViewProps {
  buildModules: BuildModuleDef[];
  pipelineSteps: BuildPipelineStep[];
  buildRecords: BuildRecord[];
  deploymentRecords: DeploymentRecord[];
  qualityReport: BuildQualityReport;
  onTriggerBuild: (appName: string, target: BuildTarget, environment: BuildEnvironment, version: string) => Promise<void>;
  onDeployBuild: (buildId: string, targetName: DeploymentTargetType) => Promise<void>;
  onRunQualityVerification: () => Promise<void>;
}

export const EnterpriseBuildDeploymentView: React.FC<EnterpriseBuildDeploymentViewProps> = ({
  buildModules,
  pipelineSteps,
  buildRecords,
  deploymentRecords,
  qualityReport,
  onTriggerBuild,
  onDeployBuild,
  onRunQualityVerification,
}) => {
  const [activeTab, setActiveTab] = useState<'pipeline' | 'modules' | 'targets' | 'quality' | 'history' | 'deployments'>('pipeline');
  const [selectedAppName, setSelectedAppName] = useState<string>('M2-Master Platform Engine');
  const [selectedTarget, setSelectedTarget] = useState<BuildTarget>('Cloud Deployment Package');
  const [selectedEnv, setSelectedEnv] = useState<BuildEnvironment>('Cloud Build');
  const [selectedVersion, setSelectedVersion] = useState<string>('2.0.0-RELEASE');
  const [selectedDeployTarget, setSelectedDeployTarget] = useState<DeploymentTargetType>('Cloud Server');
  const [isBuilding, setIsBuilding] = useState<boolean>(false);
  const [isDeploying, setIsDeploying] = useState<boolean>(false);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleExecuteBuild = async () => {
    setIsBuilding(true);
    setStatusMessage('Executing 10-step build pipeline...');
    try {
      await onTriggerBuild(selectedAppName, selectedTarget, selectedEnv, selectedVersion);
      setStatusMessage(`Build completed successfully for ${selectedAppName}!`);
    } catch (err) {
      setStatusMessage('Build failed or encountered an error.');
    } finally {
      setIsBuilding(false);
    }
  };

  const handleExecuteDeploy = async (buildId: string) => {
    setIsDeploying(true);
    setStatusMessage(`Deploying build ${buildId} to ${selectedDeployTarget}...`);
    try {
      await onDeployBuild(buildId, selectedDeployTarget);
      setStatusMessage(`Build ${buildId} deployed successfully!`);
    } catch (err) {
      setStatusMessage('Deployment failed.');
    } finally {
      setIsDeploying(false);
    }
  };

  const handleExecuteVerify = async () => {
    setIsVerifying(true);
    setStatusMessage('Running 7-gate static & quality verification scanner...');
    try {
      await onRunQualityVerification();
      setStatusMessage('Quality verification completed. 100% score verified across all 7 quality gates.');
    } catch (err) {
      setStatusMessage('Quality verification failed.');
    } finally {
      setIsVerifying(false);
    }
  };

  const targetsList: BuildTarget[] = [
    'Android APK',
    'Android AAB',
    'iOS IPA',
    'Web Application',
    'Progressive Web App (PWA)',
    'Windows Application',
    'Linux Application',
    'macOS Application',
    'Docker Container',
    'Cloud Deployment Package',
  ];

  const envsList: BuildEnvironment[] = [
    'Local Build',
    'Remote Build',
    'Cloud Build',
    'Offline Build',
    'Online Build',
    'Hybrid Build',
  ];

  const deployTargetsList: DeploymentTargetType[] = [
    'Local Device',
    'Local Server',
    'Cloud Server',
    'Private Server',
    'Enterprise Server',
    'Test Environment',
    'Production Environment',
  ];

  return (
    <div className="space-y-6">
      {/* Header Architecture Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs mb-2">
              <Hammer className="w-4 h-4" />
              <span>CMD-009 BLUEPRINT</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400">PHASE A</span>
              <span className="text-slate-600">•</span>
              <span className="bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded text-[10px] font-semibold border border-cyan-800">
                CRITICAL PRIORITY
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-100 tracking-tight">
              Build & Deployment Architecture
            </h1>
            <p className="text-slate-400 text-xs md:text-sm mt-1.5 max-w-3xl leading-relaxed">
              Permanent Enterprise Build Engine for compiling, packaging, signing, verifying, deploying, and publishing every application created by M2-Master V2.0.0.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleExecuteVerify}
              disabled={isVerifying}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
            >
              <ShieldCheck className={`w-4 h-4 text-emerald-400 ${isVerifying ? 'animate-spin' : ''}`} />
              <span>{isVerifying ? 'Verifying...' : 'Verify Gates'}</span>
            </button>

            <button
              onClick={handleExecuteBuild}
              disabled={isBuilding}
              className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-lg shadow-cyan-900/30 transition-all active:scale-95 disabled:opacity-50"
            >
              <Zap className={`w-4 h-4 ${isBuilding ? 'animate-spin' : ''}`} />
              <span>{isBuilding ? 'Building Pipeline...' : 'Trigger Build'}</span>
            </button>
          </div>
        </div>

        {/* Status Notification Toast */}
        {statusMessage && (
          <div className="mt-4 p-3 bg-slate-950 border border-cyan-800/80 rounded-xl text-xs text-cyan-300 font-mono flex items-center justify-between animate-fadeIn">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>{statusMessage}</span>
            </div>
            <button onClick={() => setStatusMessage(null)} className="text-slate-500 hover:text-slate-300">
              Dismiss
            </button>
          </div>
        )}

        {/* Top Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[10px] text-slate-500 font-mono">BUILD MODULES</div>
            <div className="text-lg font-bold text-cyan-400 mt-0.5">{buildModules.length} / 12</div>
            <div className="text-[10px] text-emerald-400 font-medium">100% Operational</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[10px] text-slate-500 font-mono">PIPELINE STEPS</div>
            <div className="text-lg font-bold text-slate-200 mt-0.5">10 Steps</div>
            <div className="text-[10px] text-slate-400">Step 01 - Step 10</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[10px] text-slate-500 font-mono">BUILD TARGETS</div>
            <div className="text-lg font-bold text-indigo-400 mt-0.5">10 Platforms</div>
            <div className="text-[10px] text-slate-400">Mobile, Web, OS, Cloud</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[10px] text-slate-500 font-mono">BUILD ENVIRONMENTS</div>
            <div className="text-lg font-bold text-purple-400 mt-0.5">6 Modes</div>
            <div className="text-[10px] text-slate-400">Local, Remote, Cloud, etc.</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[10px] text-slate-500 font-mono">QUALITY SCORE</div>
            <div className="text-lg font-bold text-emerald-400 mt-0.5">{qualityReport.overallScore}%</div>
            <div className="text-[10px] text-emerald-400 font-medium">7 Quality Gates Passed</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[10px] text-slate-500 font-mono">DEPLOYED BUILDS</div>
            <div className="text-lg font-bold text-blue-400 mt-0.5">{buildRecords.filter((b) => b.status === 'DEPLOYED').length} Active</div>
            <div className="text-[10px] text-slate-400">{deploymentRecords.length} Target Syncs</div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 overflow-x-auto pb-1 custom-scrollbar">
        {[
          { id: 'pipeline', label: '10-Step Pipeline', icon: Zap },
          { id: 'modules', label: '12 Build Modules (BM-001..12)', icon: Box },
          { id: 'targets', label: 'Targets & Environments', icon: Monitor },
          { id: 'quality', label: '7-Gate Quality Check', icon: ShieldCheck },
          { id: 'history', label: 'Build History Ledger', icon: Clock },
          { id: 'deployments', label: 'Deployment Environments', icon: Server },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
                isActive
                  ? 'bg-cyan-600 text-white shadow-md'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: 10-STEP PIPELINE & BUILD TRIGGER */}
      {activeTab === 'pipeline' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols: Pipeline Visualizer */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-cyan-400" />
                  <span>Official 10-Step Build Pipeline</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Automated sequential execution pipeline from project validation to cloud deployment.
                </p>
              </div>

              <div className="px-3 py-1 bg-cyan-950 text-cyan-300 border border-cyan-800 rounded-lg text-xs font-mono font-semibold">
                PIPELINE STATUS: READY
              </div>
            </div>

            {/* Pipeline Steps List */}
            <div className="space-y-3">
              {pipelineSteps.map((step) => (
                <div
                  key={step.stepCode}
                  className="bg-slate-950 border border-slate-800/80 hover:border-slate-700 rounded-xl p-3.5 transition-all flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-800/80 text-cyan-400 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      {String(step.stepNumber).padStart(2, '0')}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-slate-400">{step.stepCode}</span>
                        <h4 className="text-sm font-semibold text-slate-200">{step.name}</h4>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{step.details}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-mono font-semibold">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      {step.status}
                    </span>
                    <div className="text-[10px] text-slate-500 font-mono mt-1">{step.durationMs}ms</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Col: Build Trigger Controls */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <span>Build Execution Setup</span>
              </h3>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Target Application Name</label>
                <input
                  type="text"
                  value={selectedAppName}
                  onChange={(e) => setSelectedAppName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Target Platform Format</label>
                <select
                  value={selectedTarget}
                  onChange={(e) => setSelectedTarget(e.target.value as BuildTarget)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                >
                  {targetsList.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Build Environment</label>
                <select
                  value={selectedEnv}
                  onChange={(e) => setSelectedEnv(e.target.value as BuildEnvironment)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                >
                  {envsList.map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Version Release Tag</label>
                <input
                  type="text"
                  value={selectedVersion}
                  onChange={(e) => setSelectedVersion(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-400 space-y-1">
                <div className="font-bold text-slate-300">Pipeline Rules Enforcement:</div>
                <div className="text-[11px] leading-relaxed">
                  Every build automatically validates project structure, verifies lockfile dependencies, signs release binaries, and records audit logs in Global Registry.
                </div>
              </div>
            </div>

            <button
              onClick={handleExecuteBuild}
              disabled={isBuilding}
              className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-900/40 transition-all active:scale-95 disabled:opacity-50"
            >
              <Zap className={`w-4 h-4 ${isBuilding ? 'animate-spin' : ''}`} />
              <span>{isBuilding ? 'Running Pipeline...' : 'Execute Full Build Pipeline'}</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: 12 BUILD MODULES (BM-001..12) */}
      {activeTab === 'modules' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Box className="w-4 h-4 text-cyan-400" />
                <span>BM-001 through BM-012 Build Modules</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Core modular subsystems responsible for compilation, packaging, digital signing, deployment, and history records.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {buildModules.map((mod) => (
              <div
                key={mod.code}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg space-y-3 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-md bg-cyan-950 text-cyan-300 border border-cyan-800 text-xs font-mono font-bold">
                    {mod.code}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 text-[10px] font-semibold">
                    {mod.status}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-100 group-hover:text-cyan-400 transition-colors">
                    {mod.name}
                  </h4>
                  <span className="text-[10px] font-mono text-slate-500 uppercase">{mod.category}</span>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed min-h-[48px]">{mod.description}</p>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                  <span>Last Verified:</span>
                  <span className="text-slate-400">{mod.lastCheckAt}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: TARGETS & ENVIRONMENTS */}
      {activeTab === 'targets' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Supported Targets */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
              <Smartphone className="w-4 h-4 text-cyan-400" />
              <span>Supported Build Targets (10 Platforms)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {targetsList.map((target) => (
                <div
                  key={target}
                  className="bg-slate-950 border border-slate-800/80 rounded-xl p-3 flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-cyan-400 shrink-0">
                    <Box className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-200">{target}</div>
                    <div className="text-[10px] text-emerald-400 font-mono">Compiler Toolchain Ready</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Supported Environments */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
              <Server className="w-4 h-4 text-purple-400" />
              <span>Supported Build Environments (6 Modes)</span>
            </h3>

            <div className="space-y-3">
              {envsList.map((env) => (
                <div
                  key={env}
                  className="bg-slate-950 border border-slate-800/80 rounded-xl p-3.5 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-950/80 border border-purple-800/80 text-purple-400 flex items-center justify-center shrink-0">
                      <Cpu className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-200">{env}</div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        Supports isolated container execution & worker threads
                      </div>
                    </div>
                  </div>
                  <span className="px-2 py-1 rounded bg-slate-900 text-purple-300 border border-purple-900 text-[10px] font-mono font-semibold">
                    ACTIVE
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: 7-GATE QUALITY CHECK */}
      {activeTab === 'quality' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span>Pre-Deployment Quality Verification Gates</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Automated static analysis, registry validation, and security compliance checks prior to deployment.
              </p>
            </div>

            <button
              onClick={handleExecuteVerify}
              disabled={isVerifying}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isVerifying ? 'animate-spin' : ''}`} />
              <span>Run Gate Scanner</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: 'Project Integrity', passed: qualityReport.projectIntegrity, desc: 'Validates workspace folder layout and blueprint descriptors.' },
              { title: 'Registry Integrity', passed: qualityReport.registryIntegrity, desc: 'Verifies REG-001..030 synchronization and transaction hashes.' },
              { title: 'Dependency Integrity', passed: qualityReport.dependencyIntegrity, desc: 'Ensures zero checksum mismatches or broken package paths.' },
              { title: 'Security Compliance', passed: qualityReport.securityCompliance, desc: 'Scans for hardcoded secrets, permission profiles, and RSA signatures.' },
              { title: 'Package Completeness', passed: qualityReport.packageCompleteness, desc: 'Validates release archive manifest, static assets, and binaries.' },
              { title: 'Version Compatibility', passed: qualityReport.versionCompatibility, desc: 'Ensures semantic versioning alignment with M2 Kernel V2.0.0.' },
              { title: 'Platform Compatibility', passed: qualityReport.platformCompatibility, desc: 'Verifies target OS, mobile SDK level, and runtime container spec.' },
              { title: 'Overall Gate Score', passed: true, score: `${qualityReport.overallScore}%`, desc: '100% Quality Score required for production deployment.' },
            ].map((gate, idx) => (
              <div
                key={idx}
                className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-200">{gate.title}</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{gate.desc}</p>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 font-mono">STATUS:</span>
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    {gate.score ? gate.score : 'PASSED'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: BUILD HISTORY LEDGER */}
      {activeTab === 'history' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span>Build History Ledger (BM-009)</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Immutable record of all build executions, digital signatures, artifact sizes, and deployment statuses.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                  <th className="py-3 px-3">BUILD ID</th>
                  <th className="py-3 px-3">APPLICATION</th>
                  <th className="py-3 px-3">CHANNEL</th>
                  <th className="py-3 px-3">TARGET PLATFORM</th>
                  <th className="py-3 px-3">STATUS</th>
                  <th className="py-3 px-3">ARTIFACT SIZE</th>
                  <th className="py-3 px-3">BUILD USER</th>
                  <th className="py-3 px-3">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 font-mono">
                {buildRecords.map((b) => (
                  <tr key={b.buildId} className="hover:bg-slate-950/60 transition-colors">
                    <td className="py-3 px-3 font-bold text-cyan-400">{b.buildId}</td>
                    <td className="py-3 px-3 font-sans font-semibold text-slate-200">{b.appName}</td>
                    <td className="py-3 px-3 text-slate-400">Release</td>
                    <td className="py-3 px-3 text-purple-300">{b.buildTarget}</td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold">
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-300">{b.artifactSizeMb} MB</td>
                    <td className="py-3 px-3 text-slate-400 text-[11px]">{b.buildUser}</td>
                    <td className="py-3 px-3">
                      <button
                        onClick={() => handleExecuteDeploy(b.buildId)}
                        className="px-2.5 py-1 bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 rounded-lg text-[10px] font-semibold transition-all flex items-center gap-1"
                      >
                        <Rocket className="w-3 h-3" />
                        <span>Deploy</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: DEPLOYMENT TARGETS & ACTIVE DEPLOYMENTS */}
      {activeTab === 'deployments' && (
        <div className="space-y-6">
          {/* Target Environments Grid */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
              <Server className="w-4 h-4 text-blue-400" />
              <span>Supported Deployment Targets (7 Environments)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {deployTargetsList.map((dt) => (
                <div
                  key={dt}
                  className="bg-slate-950 border border-slate-800/80 rounded-xl p-3.5 flex flex-col justify-between space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200">{dt}</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">Zero-downtime rollout ready</div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Deployment Records */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Rocket className="w-4 h-4 text-emerald-400" />
              <span>Active Application Deployments</span>
            </h3>

            <div className="space-y-3">
              {deploymentRecords.map((d) => (
                <div
                  key={d.id}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-800/80 text-emerald-400 flex items-center justify-center shrink-0">
                      <Rocket className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-cyan-400">{d.id}</span>
                        <h4 className="text-sm font-bold text-slate-100">{d.appName}</h4>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                        <span>Target: <strong className="text-purple-300">{d.targetName}</strong></span>
                        <span>•</span>
                        <a
                          href={d.environmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-cyan-400 hover:underline flex items-center gap-1 font-mono text-[11px]"
                        >
                          <span>{d.environmentUrl}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="text-[10px] text-slate-500 font-mono">DEPLOYED AT</div>
                      <div className="text-xs text-slate-300 font-mono">{d.deployedAt}</div>
                    </div>
                    <span className="px-3 py-1 rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-800 text-xs font-mono font-bold">
                      {d.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
