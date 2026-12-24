// src/components/setlite/tracking/M2AppRegistrationPairingSection.tsx
// Centralized Registration & Pairing Engine for M2 Application Identity & Secure Communication Center

import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Globe,
  Key,
  Layers,
  Lock,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Server,
  Shield,
  ShieldCheck,
  Terminal,
  Trash2,
  Unlock,
  Zap,
} from 'lucide-react';
import {
  M2TrackedApplication,
} from '../../../types/m2TrackingTypes';
import {
  m2ApplicationIdentityService,
  RegistrationRequest,
  PairingVerificationResult,
} from '../../../services/m2ApplicationIdentityService';

interface M2AppRegistrationPairingSectionProps {
  applications: M2TrackedApplication[];
  onRefresh: () => void;
  onSelectAppForMonitoring: (app: M2TrackedApplication) => void;
}

export const M2AppRegistrationPairingSection: React.FC<M2AppRegistrationPairingSectionProps> = ({
  applications,
  onRefresh,
  onSelectAppForMonitoring,
}) => {
  const [formData, setFormData] = useState<RegistrationRequest>({
    name: '',
    packageIdentity: '',
    appVersion: 'v1.0.0',
    environment: 'PRODUCTION',
    sourceType: 'INTERNAL_M2',
    permissions: ['telemetry:write', 'comm:broadcast:receive'],
    protocol: 'TLS1.3_ZTR',
    city: 'San Francisco',
    country: 'United States',
    tags: ['Authorized-M2'],
  });

  const [createdApp, setCreatedApp] = useState<M2TrackedApplication | null>(null);
  const [pairingVerifyResult, setPairingVerifyResult] = useState<PairingVerificationResult | null>(null);
  const [selectedTargetAppId, setSelectedTargetAppId] = useState<string>(applications[0]?.id || '');
  const [verificationFeedback, setVerificationFeedback] = useState<string | null>(null);

  const availablePermissions = [
    'telemetry:write',
    'comm:broadcast:receive',
    'wallet:read',
    'wallet:transaction:create',
    'wallet:ledger:commit',
    'data:query',
    'reporting:export',
    'note:sync',
    'crdt:peer:connect',
    'storage:encrypted:readwrite',
    'security:isolation:enforce',
    'health:probe',
  ];

  const handleTogglePermission = (perm: string) => {
    setFormData((prev) => {
      const exists = prev.permissions.includes(perm);
      return {
        ...prev,
        permissions: exists ? prev.permissions.filter((p) => p !== perm) : [...prev.permissions, perm],
      };
    });
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.packageIdentity.trim()) {
      alert('Please provide both an Application Name and Package Identity.');
      return;
    }

    const newApp = m2ApplicationIdentityService.registerApplication(formData);
    setCreatedApp(newApp);
    setSelectedTargetAppId(newApp.id);
    onRefresh();

    // Reset name & package
    setFormData((prev) => ({
      ...prev,
      name: '',
      packageIdentity: '',
    }));
  };

  const handleVerifyPairing = () => {
    if (!selectedTargetAppId) return;
    const res = m2ApplicationIdentityService.verifyAndPairApplication(selectedTargetAppId);
    setPairingVerifyResult(res);
    setVerificationFeedback(`Pairing status verified: #${res.childRegNumber} (${res.appName}) is active.`);
    setTimeout(() => setVerificationFeedback(null), 5000);
    onRefresh();
  };

  const handleRevokePairing = (appId: string) => {
    if (confirm('Revoke cryptographic pairing for this application? Communication will be severed until re-paired.')) {
      m2ApplicationIdentityService.revokePairing(appId, 'Operator revoked pairing credentials in Identity Center');
      onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. REGISTRATION WIZARD HEADER */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-indigo-500/40 shadow-xl space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Key className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold font-mono text-slate-100">
                Application Registration & Cryptographic Pairing
              </h2>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Mutual Zero-Trust Handshake • Sequential Registry Serial Allocation • Scoped Permissions Manifest
              </p>
            </div>
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
            Vault Key Anchor Ready
          </span>
        </div>
      </div>

      {verificationFeedback && (
        <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{verificationFeedback}</span>
        </div>
      )}

      {/* 2. REGISTRATION FORM & PAIRING VERIFIER */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Register New Application */}
        <form onSubmit={handleRegisterSubmit} className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold uppercase text-slate-100 flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-400" />
              <span>Register New Authorized Application</span>
            </h3>
            <span className="text-[10px] text-slate-500">M2 Master Protocol v1.2</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400 block mb-1">APPLICATION NAME *</label>
              <input
                type="text"
                required
                placeholder="e.g. M2 Logistics Fleet Node"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">PACKAGE IDENTITY *</label>
              <input
                type="text"
                required
                placeholder="e.g. com.m2.fleet.ground"
                value={formData.packageIdentity}
                onChange={(e) => setFormData({ ...formData, packageIdentity: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">INITIAL VERSION</label>
              <input
                type="text"
                value={formData.appVersion}
                onChange={(e) => setFormData({ ...formData, appVersion: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">ENVIRONMENT</label>
              <select
                value={formData.environment}
                onChange={(e) => setFormData({ ...formData, environment: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="PRODUCTION">PRODUCTION</option>
                <option value="STAGING">STAGING</option>
                <option value="EDGE_CLUSTER">EDGE_CLUSTER</option>
                <option value="AIR_GAPPED">AIR_GAPPED</option>
                <option value="DEVELOPMENT">DEVELOPMENT</option>
              </select>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">SOURCE TYPE</label>
              <select
                value={formData.sourceType}
                onChange={(e) => setFormData({ ...formData, sourceType: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="INTERNAL_M2">INTERNAL_M2 (First Party)</option>
                <option value="EXTERNAL_DEV">EXTERNAL_DEV (Third Party)</option>
                <option value="EXTERNAL_INSTALLED">EXTERNAL_INSTALLED</option>
                <option value="LEGACY_EXISTING">LEGACY_EXISTING</option>
              </select>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">TRANSPORT PROTOCOL</label>
              <select
                value={formData.protocol}
                onChange={(e) => setFormData({ ...formData, protocol: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="TLS1.3_ZTR">TLS 1.3 Zero-Trust Tunnel</option>
                <option value="WSS_SECURE">WSS Secure WebSocket</option>
                <option value="GRPC_ENCRYPTED">gRPC Encrypted Channel</option>
                <option value="SATELLITE_BUS">Satellite Bus Uplink</option>
              </select>
            </div>
          </div>

          {/* Permissions / Scopes Checklist */}
          <div>
            <label className="text-slate-400 block mb-1.5 font-bold">PERMISSIONS & SCOPES MANIFEST</label>
            <div className="grid grid-cols-2 gap-1.5 p-3 rounded-xl bg-slate-950/70 border border-slate-800 max-h-36 overflow-y-auto">
              {availablePermissions.map((perm) => {
                const isSelected = formData.permissions.includes(perm);
                return (
                  <label
                    key={perm}
                    onClick={() => handleTogglePermission(perm)}
                    className={`flex items-center gap-2 px-2 py-1 rounded cursor-pointer transition select-none ${
                      isSelected ? 'bg-indigo-950/60 text-indigo-300' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      readOnly
                      className="rounded border-slate-700 text-indigo-600 focus:ring-0"
                    />
                    <span className="truncate">{perm}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-500/20 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Certify & Register Application</span>
          </button>
        </form>

        {/* Right: Pairing & Verification Engine */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold uppercase text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Verify & Re-Pair Application</span>
            </h3>
            <span className="text-[10px] text-emerald-400">Zero-Trust Mutual Cert</span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-slate-400 block mb-1">TARGET APPLICATION</label>
              <select
                value={selectedTargetAppId}
                onChange={(e) => setSelectedTargetAppId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                {applications.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.name} (#{app.childRegNumber}) • {app.id}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleVerifyPairing}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 font-bold transition flex items-center justify-center gap-2 cursor-pointer border border-emerald-500/30"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Validate Cryptographic Handshake</span>
            </button>

            {pairingVerifyResult && (
              <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/40 text-slate-300 space-y-2">
                <div className="flex items-center justify-between text-emerald-400 font-bold">
                  <span>HANDSHAKE CERTIFIED</span>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="space-y-1 text-[11px]">
                  <div>
                    <span className="text-slate-500">App:</span> {pairingVerifyResult.appName} (#{pairingVerifyResult.childRegNumber})
                  </div>
                  <div>
                    <span className="text-slate-500">Channel ID:</span> {pairingVerifyResult.channelId}
                  </div>
                  <div>
                    <span className="text-slate-500">Ed25519 Fingerprint:</span> {pairingVerifyResult.publicKeyFingerprint}
                  </div>
                  <div>
                    <span className="text-slate-500">Masked Credential:</span>{' '}
                    <span className="text-cyan-400 font-bold">{pairingVerifyResult.maskedCredential}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Created App Card if just registered */}
            {createdApp && (
              <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/40 text-slate-200 space-y-2">
                <div className="flex items-center justify-between text-indigo-400 font-bold">
                  <span>NEW APPLICATION CERTIFIED</span>
                  <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-[10px]">#{createdApp.childRegNumber}</span>
                </div>
                <p className="text-[11px] text-slate-300">
                  {createdApp.name} successfully anchored in M2 registry with sequential serial #{createdApp.childRegNumber}.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => onSelectAppForMonitoring(createdApp)}
                    className="flex-1 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>Open Dedicated Dashboard</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. ACTIVE PAIRING REGISTRY TABLE */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-sm font-bold font-mono uppercase text-slate-100 flex items-center gap-2">
            <Radio className="w-4 h-4 text-cyan-400" />
            <span>Authoritative Applications Pairing Registry ({applications.length})</span>
          </h3>
          <span className="text-xs font-mono text-slate-500">Auto-Refreshed via Father Heartbeat</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                <th className="pb-2">SERIAL #</th>
                <th className="pb-2">APPLICATION NAME</th>
                <th className="pb-2">PACKAGE</th>
                <th className="pb-2">CREDENTIAL</th>
                <th className="pb-2">STATUS</th>
                <th className="pb-2">ISOLATION</th>
                <th className="pb-2 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {applications.map((app) => (
                <tr key={app.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-2.5 font-bold text-indigo-400">#{app.childRegNumber}</td>
                  <td className="py-2.5 font-bold text-slate-100">{app.name}</td>
                  <td className="py-2.5 text-slate-400 text-[11px]">{app.packageIdentity}</td>
                  <td className="py-2.5 text-cyan-400">{app.credentialMasked}</td>
                  <td className="py-2.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        app.onlineStatus === 'ONLINE'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-rose-500/20 text-rose-400'
                      }`}
                    >
                      {app.onlineStatus}
                    </span>
                  </td>
                  <td className="py-2.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        app.isolationState?.level === 'ISOLATED' || app.isolationState?.level === 'EMERGENCY_LOCK'
                          ? 'bg-rose-500/20 text-rose-400'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {app.isolationState?.level || 'NORMAL'}
                    </span>
                  </td>
                  <td className="py-2.5 text-right space-x-2">
                    <button
                      onClick={() => onSelectAppForMonitoring(app)}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] transition cursor-pointer font-bold"
                    >
                      Monitor
                    </button>
                    <button
                      onClick={() => handleRevokePairing(app.id)}
                      className="px-2 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-[11px] transition cursor-pointer font-bold border border-rose-500/30"
                      title="Revoke Pairing"
                    >
                      Revoke
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
