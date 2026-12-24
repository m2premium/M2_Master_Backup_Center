// src/components/setlite/tracking/M2GlobalCommunicationChannelView.tsx
import React, { useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Cpu,
  Database,
  Download,
  Eye,
  FileCode2,
  Filter,
  Globe,
  Key,
  Layers,
  Lock,
  Play,
  Radio,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Terminal,
  Trash2,
  Users,
  Wifi,
  WifiOff,
  Zap,
} from 'lucide-react';
import {
  M2GlobalCommEnvelope,
  M2GlobalCommAcknowledgement,
  M2CommandValidationResult,
  M2GlobalCommCommandType,
  ChildNodeIdentity,
  M2CommTestScenario,
  ChildRegistrationLifecycle,
} from '../../../types/m2GlobalCommTypes';
import {
  globalCommChannel,
  AUTHORITATIVE_FATHER_IDENTITY,
  DEFAULT_CLOUD_RELAY_CONFIG,
  ALLOWED_COMMAND_POLICIES,
} from '../../../services/m2GlobalCommChannel';
import { INITIAL_TEST_SCENARIOS } from '../../../data/m2GlobalCommData';

export const M2GlobalCommunicationChannelView: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'dispatcher' | 'nodes' | 'testsuite' | 'audit' | 'relay'>('dispatcher');

  // Node & Envelope state
  const [childNodes, setChildNodes] = useState<ChildNodeIdentity[]>(globalCommChannel.getChildNodes());
  const [selectedNodeId, setSelectedNodeId] = useState<string>('APP-1850');
  const [selectedCommandType, setSelectedCommandType] = useState<M2GlobalCommCommandType>('STATUS_REQUEST');
  const [customPayload, setCustomPayload] = useState<string>(
    JSON.stringify({ detailLevel: 'FULL', requestedMetrics: ['cpu', 'memory', 'latency', 'geo'] }, null, 2)
  );

  // Dispatch & Result state
  const [isDispatching, setIsDispatching] = useState<boolean>(false);
  const [lastDispatchedEnvelope, setLastDispatchedEnvelope] = useState<M2GlobalCommEnvelope | null>(null);
  const [lastValidationResult, setLastValidationResult] = useState<M2CommandValidationResult | null>(null);
  const [lastAck, setLastAck] = useState<M2GlobalCommAcknowledgement | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Test Suite state
  const [testScenarios, setTestScenarios] = useState<M2CommTestScenario[]>(INITIAL_TEST_SCENARIOS);
  const [isRunningTests, setIsRunningTests] = useState<boolean>(false);
  const [testFilter, setTestFilter] = useState<'ALL' | 'PASS' | 'FAIL'>('ALL');

  // Candidate Registration Modal / Form state
  const [showRegModal, setShowRegModal] = useState<boolean>(false);
  const [regSeqNumber, setRegSeqNumber] = useState<number>(1857);
  const [regAppName, setRegAppName] = useState<string>('M2 IoT Telemetry Beacon');
  const [regPackage, setRegPackage] = useState<string>('app.m2.beacon.iot');

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDispatchCommand = () => {
    setIsDispatching(true);
    let parsedPayload: any = {};
    try {
      parsedPayload = JSON.parse(customPayload);
    } catch (e) {
      parsedPayload = { raw: customPayload };
    }

    const envelope = globalCommChannel.createCommandEnvelope(selectedNodeId, selectedCommandType, parsedPayload);
    setLastDispatchedEnvelope(envelope);

    setTimeout(() => {
      const res = globalCommChannel.dispatchCommand(envelope);
      setLastValidationResult(res.validation);
      setLastAck(res.acknowledgement || null);
      setChildNodes(globalCommChannel.getChildNodes());
      setIsDispatching(false);
    }, 350);
  };

  const handleRunFullTestSuite = () => {
    setIsRunningTests(true);
    setTimeout(() => {
      const results = globalCommChannel.runFullVerificationTestSuite();
      setTestScenarios(results);
      setChildNodes(globalCommChannel.getChildNodes());
      setIsRunningTests(false);
    }, 600);
  };

  const handleRegisterNewCandidate = () => {
    const candidate = globalCommChannel.registerChildCandidate({
      childRegNumber: regSeqNumber,
      packageIdentity: regPackage,
      appName: regAppName,
      moduleVersion: 'v1.0.0',
      childTrackerVersion: 'v1.2.0-ct',
      securityFingerprint: `SHA256:${Math.random().toString(36).slice(2, 14)}`,
    });
    setChildNodes(globalCommChannel.getChildNodes());
    setSelectedNodeId(candidate.nodeId);
    setShowRegModal(false);
    setRegSeqNumber(regSeqNumber + 1);
  };

  const handleUpdateNodeState = (nodeId: string, state: ChildRegistrationLifecycle) => {
    globalCommChannel.setChildLifecycleState(nodeId, state);
    setChildNodes(globalCommChannel.getChildNodes());
  };

  const handleAuthorizeNode = (nodeId: string) => {
    globalCommChannel.authenticateChildNode(nodeId, globalCommChannel.getChildNode(nodeId)?.securityFingerprint || '');
    globalCommChannel.authorizeChildNode(nodeId, ['TELEMETRY_READ', 'HEARTBEAT_SIGNAL', 'SOFTWARE_LIFECYCLE', 'SYSTEM_GOVERNANCE', 'SECURITY_CONTROL']);
    setChildNodes(globalCommChannel.getChildNodes());
  };

  const passCount = testScenarios.filter((t) => t.status === 'PASS').length;
  const failCount = testScenarios.filter((t) => t.status === 'FAIL').length;

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-cyan-950/40 to-slate-900 border border-cyan-500/40 shadow-xl space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-lg shadow-cyan-500/10">
              <Radio className="w-7 h-7 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-black text-slate-100 tracking-wide">
                  M2 Global Communication Channel Foundation
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  PROTOCOL V1.0 (FCSC-v1.2.0)
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  CHANNEL OPERATIONAL
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Authoritative Father Module ⇄ Child Nodes Communication Boundary with 8-Stage Command Security, Replay Defense, and Cloud Relay Integration.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRunFullTestSuite}
              disabled={isRunningTests}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold font-mono flex items-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-50"
            >
              <Zap className={`w-3.5 h-3.5 ${isRunningTests ? 'animate-spin' : ''}`} />
              <span>{isRunningTests ? 'Verifying 20 Tests...' : 'Run 20-Point Verification'}</span>
            </button>
          </div>
        </div>

        {/* Global Node Identity Card */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2 text-xs font-mono">
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
            <span className="text-[10px] text-slate-400 flex items-center gap-1">
              <Shield className="w-3 h-3 text-cyan-400" />
              Father Identity (Authoritative)
            </span>
            <span className="text-cyan-300 font-bold mt-1 text-[11px] truncate" title={AUTHORITATIVE_FATHER_IDENTITY.nodeId}>
              {AUTHORITATIVE_FATHER_IDENTITY.nodeId}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
            <span className="text-[10px] text-slate-400 flex items-center gap-1">
              <Globe className="w-3 h-3 text-blue-400" />
              M2 Master Cloud Relay
            </span>
            <span className="text-blue-300 font-bold mt-1 text-[11px] truncate">
              {DEFAULT_CLOUD_RELAY_CONFIG.projectId} ({DEFAULT_CLOUD_RELAY_CONFIG.projectNumber})
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
            <span className="text-[10px] text-slate-400 flex items-center gap-1">
              <Lock className="w-3 h-3 text-emerald-400" />
              Replay Protection Shield
            </span>
            <span className="text-emerald-300 font-bold mt-1 text-[11px]">
              Active (Nonce + MessageId Cache)
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
            <span className="text-[10px] text-slate-400 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-cyan-400" />
              Verification Test Status
            </span>
            <span className="text-emerald-400 font-bold mt-1 text-[11px] flex items-center gap-1">
              <span>{passCount} / {testScenarios.length} Passed</span>
              {failCount === 0 && <span className="text-emerald-400">(100% Green)</span>}
            </span>
          </div>
        </div>
      </div>

      {/* Target Flow Architecture Diagram */}
      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-mono space-y-2">
        <div className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-cyan-400" />
          <span>M2 Target Communication Flow Protocol Pipeline</span>
        </div>
        <div className="flex items-center justify-between overflow-x-auto gap-2 py-2 text-[10px] text-slate-300">
          {[
            { step: '1', title: 'FATHER MODULE', desc: 'Command Origin' },
            { step: '2', title: 'GLOBAL CHANNEL', desc: 'Envelope Serialization' },
            { step: '3', title: 'AUTHENTICATION', desc: 'HMAC-SHA256 Token' },
            { step: '4', title: 'AUTHORIZATION', desc: 'Scope Policy Gate' },
            { step: '5', title: 'VALIDATION', desc: 'Freshness & Replay' },
            { step: '6', title: 'CLOUD RELAY', desc: 'm2-master-cloud' },
            { step: '7', title: 'CHILD NODE', desc: 'Authoritative Target' },
            { step: '8', title: 'EXECUTION', desc: 'Safe Operational' },
            { step: '9', title: 'ACKNOWLEDGEMENT', desc: 'Telemetry & Result' },
          ].map((item, idx) => (
            <React.Fragment key={item.step}>
              <div className="p-2 rounded-lg bg-slate-950 border border-cyan-500/30 flex flex-col items-center text-center min-w-[95px] flex-shrink-0 shadow">
                <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-300 font-bold flex items-center justify-center text-[9px] mb-1">
                  {item.step}
                </span>
                <span className="font-bold text-cyan-300 text-[10px]">{item.title}</span>
                <span className="text-[9px] text-slate-400 mt-0.5">{item.desc}</span>
              </div>
              {idx < 8 && <ArrowRight className="w-3.5 h-3.5 text-cyan-500/60 flex-shrink-0" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto text-xs">
        {[
          { id: 'dispatcher', label: 'Command Dispatcher & Envelope Inspector', icon: Send },
          { id: 'nodes', label: `Node Registry & Lifecycle Gateway (${childNodes.length})`, icon: Smartphone },
          { id: 'testsuite', label: `20-Point Verification Test Suite (${passCount}/${testScenarios.length})`, icon: ShieldCheck },
          { id: 'audit', label: 'Security & Replay Audit Ledger', icon: Terminal },
          { id: 'relay', label: 'M2 Master Cloud Relay Spec', icon: Globe },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl font-medium flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-lg shadow-cyan-500/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUBTAB 1: COMMAND DISPATCHER & ENVELOPE INSPECTOR */}
      {activeSubTab === 'dispatcher' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Dispatch Controls Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <Send className="w-4 h-4 text-cyan-400" />
                  <span>Dispatch Command to Child Node</span>
                </h3>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40">
                  8-Stage Gate Active
                </span>
              </div>

              {/* Target Node Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-300">Target Child Node:</label>
                <select
                  value={selectedNodeId}
                  onChange={(e) => setSelectedNodeId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-400"
                >
                  {childNodes.map((n) => (
                    <option key={n.nodeId} value={n.nodeId}>
                      #{n.childRegNumber} {n.appName} ({n.packageIdentity}) - [{n.registrationState}]
                    </option>
                  ))}
                </select>
              </div>

              {/* Command Primitive Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-300">Command Category (Safe Catalog):</label>
                <select
                  value={selectedCommandType}
                  onChange={(e) => {
                    const ct = e.target.value as M2GlobalCommCommandType;
                    setSelectedCommandType(ct);
                    if (ct === 'UPDATE' || ct === 'UPGRADE') {
                      setCustomPayload(JSON.stringify({ targetVersion: 'v2.5.0-release', releaseChecksum: 'SHA256:abc12345' }, null, 2));
                    } else if (ct === 'STATUS_REQUEST') {
                      setCustomPayload(JSON.stringify({ detailLevel: 'FULL', requestedMetrics: ['cpu', 'memory', 'latency', 'geo'] }, null, 2));
                    } else if (ct === 'MAINTENANCE_MODE' || ct === 'FREEZE') {
                      setCustomPayload(JSON.stringify({ reason: 'Scheduled Infrastructure Upgrades', durationMinutes: 30 }, null, 2));
                    } else {
                      setCustomPayload(JSON.stringify({ triggeredAt: new Date().toISOString() }, null, 2));
                    }
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-400"
                >
                  {Object.keys(ALLOWED_COMMAND_POLICIES).map((k) => (
                    <option key={k} value={k}>
                      {k} (Required Scope: {ALLOWED_COMMAND_POLICIES[k as M2GlobalCommCommandType].requiredScope})
                    </option>
                  ))}
                </select>
              </div>

              {/* Payload Editor */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-mono text-slate-300">Payload Parameters (JSON):</label>
                  <span className="text-[10px] text-slate-400 font-mono">No sensitive tokens allowed</span>
                </div>
                <textarea
                  value={customPayload}
                  onChange={(e) => setCustomPayload(e.target.value)}
                  rows={5}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs font-mono text-emerald-300 focus:outline-none focus:border-cyan-400"
                />
              </div>

              {/* Dispatch Action Button */}
              <button
                onClick={handleDispatchCommand}
                disabled={isDispatching}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs font-mono flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-50"
              >
                <Send className={`w-4 h-4 ${isDispatching ? 'animate-spin' : ''}`} />
                <span>{isDispatching ? 'Validating & Dispatching...' : 'Dispatch Canonical Command Envelope'}</span>
              </button>
            </div>
          </div>

          {/* Envelope & Acknowledgement Live Inspector Column */}
          <div className="lg:col-span-7 space-y-4">
            {/* Validation & Ack Status Bar */}
            {lastValidationResult && (
              <div
                className={`p-4 rounded-xl border text-xs font-mono flex items-center justify-between gap-3 ${
                  lastValidationResult.isValid
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                    : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {lastValidationResult.isValid ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0" />
                  )}
                  <div>
                    <div className="font-bold">
                      {lastValidationResult.isValid ? '8-Step Security Validation PASSED' : `Validation FAILED at ${lastValidationResult.step}`}
                    </div>
                    <div className="text-[11px] opacity-85 mt-0.5">{lastValidationResult.details}</div>
                  </div>
                </div>
                {lastAck && (
                  <span
                    className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                      lastAck.status === 'SUCCESS'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : lastAck.status === 'REJECTED'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    }`}
                  >
                    ACK: {lastAck.status} ({lastAck.executionDurationMs}ms)
                  </span>
                )}
              </div>
            )}

            {/* Canonical Envelope JSON View */}
            {lastDispatchedEnvelope ? (
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-cyan-400 flex items-center gap-1.5">
                    <FileCode2 className="w-3.5 h-3.5" />
                    <span>Dispatched Envelope: {lastDispatchedEnvelope.messageId}</span>
                  </span>
                  <button
                    onClick={() => copyToClipboard(JSON.stringify(lastDispatchedEnvelope, null, 2), 'envelope')}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-mono flex items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === 'envelope' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'envelope' ? 'Copied' : 'Copy Envelope'}</span>
                  </button>
                </div>
                <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-cyan-300 overflow-x-auto max-h-64 custom-scrollbar">
                  {JSON.stringify(lastDispatchedEnvelope, null, 2)}
                </pre>
              </div>
            ) : (
              <div className="p-8 rounded-2xl bg-slate-900/50 border border-slate-800 border-dashed text-center text-xs font-mono text-slate-400">
                <Radio className="w-8 h-8 mx-auto text-slate-500 mb-2 opacity-50" />
                <span>Select a command and click Dispatch to inspect the canonical envelope and live acknowledgement receipt.</span>
              </div>
            )}

            {/* Acknowledgement Receipt JSON View */}
            {lastAck && (
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Acknowledgement Receipt: {lastAck.ackId}</span>
                  </span>
                  <button
                    onClick={() => copyToClipboard(JSON.stringify(lastAck, null, 2), 'ack')}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-mono flex items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === 'ack' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'ack' ? 'Copied' : 'Copy Ack'}</span>
                  </button>
                </div>
                <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-x-auto max-h-56 custom-scrollbar">
                  {JSON.stringify(lastAck, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 2: NODE REGISTRY & LIFECYCLE GATEWAY */}
      {activeSubTab === 'nodes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-cyan-400" />
                <span>Tracked Child Node Identities & Registration States</span>
              </h3>
              <p className="text-xs text-slate-400">
                Numbers-Only Registration, Cryptographic Authentication, and Explicit Scope Authorization Separation.
              </p>
            </div>
            <button
              onClick={() => setShowRegModal(true)}
              className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 shadow cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Register Candidate Node</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/90 shadow-xl">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-3">Seq / Node ID</th>
                  <th className="p-3">Application Name</th>
                  <th className="p-3">Package Identity</th>
                  <th className="p-3">Registration State</th>
                  <th className="p-3">Authentication</th>
                  <th className="p-3">Authorization Scopes</th>
                  <th className="p-3">Connection</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-300">
                {childNodes.map((node) => (
                  <tr key={node.nodeId} className="hover:bg-slate-850/50">
                    <td className="p-3 font-bold text-cyan-300">
                      #{node.childRegNumber} <span className="text-[10px] text-slate-400 block">{node.nodeId}</span>
                    </td>
                    <td className="p-3 font-medium text-slate-200">{node.appName}</td>
                    <td className="p-3 text-slate-400">{node.packageIdentity}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          node.registrationState === 'ACTIVE'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : node.registrationState === 'REGISTRATION_PENDING'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : node.registrationState === 'OFFLINE'
                            ? 'bg-slate-700/40 text-slate-400 border border-slate-600'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {node.registrationState}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={node.authenticationState === 'AUTHENTICATED' ? 'text-emerald-400' : 'text-amber-400'}>
                        {node.authenticationState}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {node.assignedScopes.map((sc) => (
                          <span key={sc} className="px-1.5 py-0.5 rounded bg-slate-950 text-[9px] text-cyan-400 border border-slate-800">
                            {sc}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3">
                      <span className={node.connectionState === 'CONNECTED' ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                        {node.connectionState}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {node.registrationState === 'REGISTRATION_PENDING' && (
                          <button
                            onClick={() => handleAuthorizeNode(node.nodeId)}
                            className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold cursor-pointer"
                          >
                            Authorize
                          </button>
                        )}
                        {node.registrationState === 'ACTIVE' ? (
                          <button
                            onClick={() => handleUpdateNodeState(node.nodeId, 'OFFLINE')}
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] cursor-pointer"
                          >
                            Set Offline
                          </button>
                        ) : (
                          <button
                            onClick={() => handleUpdateNodeState(node.nodeId, 'ACTIVE')}
                            className="px-2 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-[10px] cursor-pointer"
                          >
                            Set Active
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 3: 20-POINT AUTOMATED VERIFICATION TEST SUITE */}
      {activeSubTab === 'testsuite' && (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>20-Point Global Communication Channel Verification Test Suite</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Comprehensive test harness executing all required security, replay, freshness, and lifecycle validation scenarios.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 text-xs font-mono">
                  <button
                    onClick={() => setTestFilter('ALL')}
                    className={`px-2.5 py-1 rounded-lg ${testFilter === 'ALL' ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40' : 'text-slate-400'}`}
                  >
                    All ({testScenarios.length})
                  </button>
                  <button
                    onClick={() => setTestFilter('PASS')}
                    className={`px-2.5 py-1 rounded-lg ${testFilter === 'PASS' ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40' : 'text-slate-400'}`}
                  >
                    Passed ({passCount})
                  </button>
                </div>

                <button
                  onClick={handleRunFullTestSuite}
                  disabled={isRunningTests}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white text-xs font-bold font-mono flex items-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-50"
                >
                  <Zap className={`w-3.5 h-3.5 ${isRunningTests ? 'animate-spin' : ''}`} />
                  <span>{isRunningTests ? 'Running Scenarios...' : 'Execute All 20 Tests'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {testScenarios
              .filter((t) => (testFilter === 'ALL' ? true : t.status === testFilter))
              .map((test) => (
                <div
                  key={test.id}
                  className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between space-y-2 shadow"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-800 text-cyan-400 text-[10px] font-mono font-bold flex items-center justify-center">
                        {test.id}
                      </span>
                      <span className="text-xs font-bold text-slate-200">{test.name}</span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        test.status === 'PASS'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : test.status === 'RUNNING'
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 animate-pulse'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      }`}
                    >
                      {test.status} {test.executionTimeMs ? `(${test.executionTimeMs}ms)` : ''}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400">{test.description}</p>

                  <div className="pt-2 border-t border-slate-800 text-[10px] font-mono text-cyan-300">
                    <span className="text-slate-500 font-bold mr-1">Result:</span>
                    <span>{test.details}</span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* SUBTAB 4: SECURITY & REPLAY AUDIT LEDGER */}
      {activeSubTab === 'audit' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              <span>Immutable Communication & Security Audit Ledger</span>
            </h3>
            <span className="text-[10px] font-mono text-slate-400">Zero credentials logged</span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/90 shadow-xl">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Event</th>
                  <th className="p-3">Actor / Target</th>
                  <th className="p-3">Outcome</th>
                  <th className="p-3">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-300">
                {globalCommChannel.getAuditLogs().map((log) => (
                  <tr key={log.id} className="hover:bg-slate-850/50">
                    <td className="p-3 text-slate-400 whitespace-nowrap">{log.timestamp}</td>
                    <td className="p-3 font-bold text-cyan-300">{log.event}</td>
                    <td className="p-3 text-slate-300 whitespace-nowrap">
                      {log.actorId} → {log.targetId}
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          log.outcome === 'SUCCESS'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {log.outcome}
                      </span>
                    </td>
                    <td className="p-3 text-slate-300 max-w-md truncate" title={log.summary}>
                      {log.summary}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 5: M2 MASTER CLOUD RELAY SPECIFICATION */}
      {activeSubTab === 'relay' && (
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4 text-xs font-mono">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100">M2 Master Cloud Relay Architecture</h3>
              <p className="text-slate-400">Target Google Cloud / Firebase Project Specifications</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <span className="text-[10px] uppercase text-cyan-400 font-bold">Cloud Target Specifications</span>
              <div className="space-y-1 text-slate-300">
                <div>Project Name: <strong className="text-white">M2 Master Cloud</strong></div>
                <div>Project ID: <strong className="text-cyan-300">{DEFAULT_CLOUD_RELAY_CONFIG.projectId}</strong></div>
                <div>Project Number: <strong className="text-cyan-300">{DEFAULT_CLOUD_RELAY_CONFIG.projectNumber}</strong></div>
                <div>Target Region: <strong className="text-emerald-300">{DEFAULT_CLOUD_RELAY_CONFIG.cloudRegion}</strong></div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <span className="text-[10px] uppercase text-emerald-400 font-bold">Reliability Parameters</span>
              <div className="space-y-1 text-slate-300">
                <div>Max Retries: <strong className="text-white">{DEFAULT_CLOUD_RELAY_CONFIG.retryLimit}</strong></div>
                <div>Ack Timeout: <strong className="text-white">{DEFAULT_CLOUD_RELAY_CONFIG.ackTimeoutSeconds}s</strong></div>
                <div>Max Queue Depth: <strong className="text-white">{DEFAULT_CLOUD_RELAY_CONFIG.maxQueueDepth} Envelopes</strong></div>
                <div>Offline Buffer Policy: <strong className="text-emerald-300">Auto-Spool & Drain on Heartbeat</strong></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Candidate Registration Modal */}
      {showRegModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Zap className="w-4 h-4 text-cyan-400" />
                <span>Register New Child Candidate Node</span>
              </h4>
              <button onClick={() => setShowRegModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs font-mono">
              <div className="space-y-1">
                <label className="text-slate-400">Sequential Registration # (Numbers-Only):</label>
                <input
                  type="number"
                  value={regSeqNumber}
                  onChange={(e) => setRegSeqNumber(parseInt(e.target.value) || 1857)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-cyan-300"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400">Application Name:</label>
                <input
                  type="text"
                  value={regAppName}
                  onChange={(e) => setRegAppName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400">Package Identity:</label>
                <input
                  type="text"
                  value={regPackage}
                  onChange={(e) => setRegPackage(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowRegModal(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-mono cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleRegisterNewCandidate}
                className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold cursor-pointer"
              >
                Register Candidate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
