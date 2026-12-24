// packages/m2-universal-child-tracking/components/M2ConnectorWidget.tsx
// Optional Portable React UI Component for M2 Child Apps (M2 Schools, M2 Hotels, M2 Wallet, etc.)
// Strictly separates Option A (URL) vs Option B (JSON Import) and Connection vs Tracking Activation.

import React, { useState } from 'react';
import { useM2ChildTracking } from '../react/useM2ChildTracking';
import { M2_CANONICAL_CONTRACT_VERSION } from '../configuration/index';
import { M2UctcChildPlatform } from '../types/index';

export interface M2ConnectorWidgetProps {
  childAppId: string;
  appName: string;
  packageIdentity: string;
  platform?: M2UctcChildPlatform;
  defaultApiUrl?: string;
}

export const M2ConnectorWidget: React.FC<M2ConnectorWidgetProps> = ({
  childAppId,
  appName,
  packageIdentity,
  platform = 'Web',
  defaultApiUrl = '',
}) => {
  const {
    state,
    busy,
    importConfiguration,
    registerApp,
    connect,
    disconnect,
    requestPermission,
    startTracking,
    stopTracking,
    revoke,
  } = useM2ChildTracking({
    childAppId,
    appName,
    packageIdentity,
    platform,
    apiBaseUrl: defaultApiUrl,
  });

  const [apiUrlInput, setApiUrlInput] = useState(defaultApiUrl);
  const [apiIdentifierInput, setApiIdentifierInput] = useState(state.apiIdentifier);
  const [configJsonInput, setConfigJsonInput] = useState('');
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleOptionAConnect = async () => {
    const cfgRes = importConfiguration({
      apiUrl: apiUrlInput,
      apiIdentifier: apiIdentifierInput,
      apiVersion: M2_CANONICAL_CONTRACT_VERSION,
    });
    if (!cfgRes.success) {
      setFeedback(cfgRes.error || 'Invalid URL configuration.');
      return;
    }
    const conn = await connect();
    setFeedback(`${conn.connectionStatus}: ${conn.message}`);
  };

  const handleOptionBImport = async () => {
    const cfgRes = importConfiguration(configJsonInput);
    if (!cfgRes.success || !cfgRes.data) {
      setFeedback(cfgRes.error || 'Invalid configuration JSON.');
      return;
    }
    setApiUrlInput(cfgRes.data.baseUrl);
    setApiIdentifierInput(cfgRes.data.apiIdentifier);
    const conn = await connect();
    setFeedback(`${conn.connectionStatus}: ${conn.message}`);
  };

  const handleRegisterAndConnect = async () => {
    const reg = await registerApp();
    if (!reg.success) {
      setFeedback(reg.error || 'Registration failed.');
      return;
    }
    const conn = await connect();
    setFeedback(`Registered ${reg.data?.appRegistrationId} · ${conn.connectionStatus}`);
  };

  const handleEnableTracking = async () => {
    const perm = await requestPermission({
      guardianConsentGranted: guardianConsent,
      osLocationPermission: 'granted',
      foregroundGps: true,
    });
    if (!perm.success) {
      setFeedback(perm.error || 'Permission denied.');
      return;
    }
    const startRes = await startTracking();
    setFeedback(startRes.success ? 'Authorized tracking active.' : startRes.error || 'Blocked.');
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-4 text-xs text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div>
          <h3 className="font-semibold text-sm">{appName} — M2 Tracking Connector (v{state.connectorVersion})</h3>
          <p className="font-mono text-slate-400">
            {state.environmentLabel} · {state.connectionStatus} · Tracking:{' '}
            {state.trackingActive ? 'ACTIVE' : 'INACTIVE'}
          </p>
        </div>
      </div>

      {feedback && (
        <div className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200">
          {feedback}
        </div>
      )}

      <div className="space-y-2">
        <div className="font-semibold text-slate-300">Option A — Connect with API URL</div>
        <input
          type="text"
          value={apiUrlInput}
          onChange={(e) => setApiUrlInput(e.target.value)}
          placeholder="https://your-authorized-m2-api-domain/api/m2-child-tracking"
          className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 font-mono"
        />
        <input
          type="text"
          value={apiIdentifierInput}
          onChange={(e) => setApiIdentifierInput(e.target.value)}
          placeholder="M2-API-..."
          className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 font-mono"
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={handleOptionAConnect}
            className="px-3 py-1.5 rounded bg-emerald-600 text-slate-950 font-semibold cursor-pointer"
          >
            CONNECT TO M2 MASTER
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleRegisterAndConnect}
            className="px-3 py-1.5 rounded bg-cyan-600 text-slate-950 font-semibold cursor-pointer"
          >
            Register Child App
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => disconnect()}
            className="px-3 py-1.5 rounded bg-slate-800 border border-slate-700 cursor-pointer"
          >
            Disconnect
          </button>
        </div>
      </div>

      <div className="space-y-2 border-t border-slate-800 pt-3">
        <div className="font-semibold text-slate-300">Option B — Import M2 API Configuration JSON</div>
        <textarea
          rows={2}
          value={configJsonInput}
          onChange={(e) => setConfigJsonInput(e.target.value)}
          placeholder='{"apiIdentifier":"M2-API-...","apiVersion":"4.0.0-M2FT","baseUrl":"https://..."}'
          className="w-full rounded border border-slate-700 bg-slate-950 p-2 font-mono"
        />
        <button
          type="button"
          disabled={busy}
          onClick={handleOptionBImport}
          className="px-3 py-1.5 rounded bg-slate-800 border border-cyan-500/40 text-cyan-200 cursor-pointer"
        >
          Import Configuration JSON
        </button>
      </div>

      <div className="space-y-2 border-t border-slate-800 pt-3">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={guardianConsent}
            onChange={(e) => setGuardianConsent(e.target.checked)}
          />
          <span>Guardian Authorization & Location Permission Granted</span>
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={handleEnableTracking}
            className="px-3 py-1.5 rounded bg-cyan-600 text-slate-950 font-semibold cursor-pointer"
          >
            Start Authorized Tracking
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => stopTracking()}
            className="px-3 py-1.5 rounded bg-slate-800 border border-slate-700 cursor-pointer"
          >
            Stop Tracking
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => revoke()}
            className="px-3 py-1.5 rounded bg-rose-950 border border-rose-500/40 text-rose-200 cursor-pointer"
          >
            Revoke Authorization
          </button>
        </div>
      </div>
    </section>
  );
};
