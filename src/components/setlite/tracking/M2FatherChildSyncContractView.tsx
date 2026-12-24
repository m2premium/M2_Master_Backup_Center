// src/components/setlite/tracking/M2FatherChildSyncContractView.tsx
import React, { useState } from 'react';
import {
  Activity,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Cpu,
  Database,
  FileCode2,
  Globe,
  Key,
  Layers,
  Lock,
  Play,
  Radio,
  RefreshCw,
  Send,
  Server,
  Shield,
  ShieldCheck,
  Terminal,
  Wifi,
  Zap,
} from 'lucide-react';
import { FATHER_CHILD_SYNC_CONTRACT } from '../../../data/m2TrackingData';
import { FatherChildSyncContract } from '../../../types/m2TrackingTypes';

export const M2FatherChildSyncContractView: React.FC = () => {
  const contract = FATHER_CHILD_SYNC_CONTRACT;
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Live Simulator state
  const [testRegNumber, setTestRegNumber] = useState<number>(1850);
  const [testPayload, setTestPayload] = useState<string>(
    JSON.stringify(
      {
        cpuUsagePct: 14.2,
        memoryUsagePct: 28.5,
        latencyMs: 18,
        activeSessions: 384,
        lat: 37.7749,
        lng: -122.4194,
      },
      null,
      2
    )
  );
  const [simulatedResponse, setSimulatedResponse] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleRunSimulator = () => {
    setIsSimulating(true);
    setTimeout(() => {
      let parsed = {};
      try {
        parsed = JSON.parse(testPayload);
      } catch (e) {}

      const responseObj = {
        status: 'AUTHORITATIVE_SYNC_SUCCESS',
        protocolVersion: contract.protocolVersion,
        fatherNodeId: contract.fatherIdentity,
        childRegNumber: testRegNumber,
        timestamp: new Date().toISOString(),
        hmacVerified: true,
        dispatchedCommands: [],
        offlineQueueDepth: 0,
        telemetryAcknowledged: {
          receivedMetricsCount: Object.keys(parsed).length,
          satelliteLock: 'GPS_GALILEO_CARRIER_LOCKED',
          differentialCorrectionApplied: true,
        },
      };

      setSimulatedResponse(JSON.stringify(responseObj, null, 2));
      setIsSimulating(false);
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-cyan-950/40 to-slate-900 border border-cyan-500/40 shadow-xl space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                Father / Child Brain Synchronization Contract
              </h2>
              <p className="text-xs font-mono text-cyan-400/90">
                Authoritative Protocol: {contract.protocolVersion} • Specification: {contract.specificationVersion}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Father Gateway Active
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-300 max-w-4xl leading-relaxed">
          The Father Brain (MOD-011 Satellite Geolocation & Application Tracking Center) enforces an encrypted, transaction-safe synchronization contract. All registered child applications maintain persistent background heartbeats, transmit real-time telemetry, ingest operational management commands, and execute automatic offline queues with monotonic reconciliation.
        </p>
      </div>

      {/* Protocol Architecture Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
        {/* Endpoints */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="text-slate-300 font-bold text-sm flex items-center gap-2">
            <Globe className="w-4 h-4 text-cyan-400" />
            <span>Authoritative Endpoints</span>
          </div>
          <div className="space-y-2 text-slate-400">
            {Object.entries(contract.endpoints).map(([name, endpoint]) => (
              <div key={name} className="p-2 rounded-lg bg-slate-950 border border-slate-800/80 space-y-0.5">
                <div className="text-[10px] text-slate-500 uppercase font-bold">{name}</div>
                <div className="text-cyan-300 font-mono text-[11px] truncate">{endpoint}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Security & Token Scheme */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="text-slate-300 font-bold text-sm flex items-center gap-2">
            <Key className="w-4 h-4 text-amber-400" />
            <span>Cryptographic Security</span>
          </div>
          <div className="space-y-2.5 text-slate-400">
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Authentication Type</span>
              <div className="text-emerald-400 font-bold">{contract.securityScheme.authType}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Token Format</span>
              <div className="text-cyan-300 text-[10px] truncate">{contract.securityScheme.tokenFormat}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Signature Algorithm</span>
              <div className="text-slate-300 text-[10px]">{contract.securityScheme.signatureAlgorithm}</div>
            </div>
          </div>
        </div>

        {/* Rules & Compatibility */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="text-slate-300 font-bold text-sm flex items-center gap-2">
            <Zap className="w-4 h-4 text-purple-400" />
            <span>Sync Rules & Compatibility</span>
          </div>
          <div className="space-y-2.5 text-slate-400">
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Offline Sync Rule</span>
              <p className="text-slate-300 text-[11px] leading-relaxed">{contract.offlineSyncRule}</p>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Minimum Tracker Version</span>
              <div className="text-cyan-300">{contract.versionCompatibility.minChildTrackerVersion}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Father/Child Telemetry Simulator */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-slate-100">
              Interactive Protocol Gateway Simulator
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Test child heartbeat and telemetry ingestion directly against the Father Brain
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs font-mono">
          {/* Request Input */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-300">Target Child Registration #</label>
              <input
                type="number"
                value={testRegNumber}
                onChange={(e) => setTestRegNumber(parseInt(e.target.value, 10) || 1850)}
                className="w-28 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-cyan-300 text-xs font-mono text-right"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-300 block mb-1">
                Child Telemetry Payload (JSON)
              </label>
              <textarea
                value={testPayload}
                onChange={(e) => setTestPayload(e.target.value)}
                rows={8}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-cyan-300 font-mono text-xs focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <button
              onClick={handleRunSimulator}
              disabled={isSimulating}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50"
            >
              <Send className={`w-4 h-4 ${isSimulating ? 'animate-spin' : ''}`} />
              <span>{isSimulating ? 'Processing Handshake...' : 'Transmit Test Telemetry Packet'}</span>
            </button>
          </div>

          {/* Response Output */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-300">
                Father Gateway Response Stream
              </label>
              {simulatedResponse && (
                <button
                  onClick={() => copyToClipboard(simulatedResponse, 'resp')}
                  className="text-cyan-400 hover:underline text-[10px] flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === 'resp' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>Copy Response</span>
                </button>
              )}
            </div>

            <pre className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-emerald-400 font-mono text-xs overflow-x-auto h-[235px] custom-scrollbar">
              {simulatedResponse ||
                `// Click "Transmit Test Telemetry Packet" to initiate authenticated handshake\n// with Father Node ${contract.fatherIdentity}`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
