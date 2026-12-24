// src/components/m2module/M2UniversalChildTrackingConnector.tsx
// M2-CMD-CHILD-TRACKING-001 — PHASE 3: Reusable Universal Child App Connector Component
// Internal ID: m2UniversalChildTrackingConnector
// Display Name: M2 Child Tracking

import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Link2,
  Lock,
  MapPin,
  Radio,
  RefreshCw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Unplug,
  UserCheck,
  Wifi,
} from 'lucide-react';
import {
  ChildAppConnectionPhaseStatus,
  OsLocationPermissionState,
  UniversalConnectorConfig,
} from '../../types/m2UniversalChildTrackingTypes';
import {
  CANONICAL_TRACKING_API_VERSION,
  classifyTrackingEndpointEnvironment,
  parseTrackingApiConfigurationInput,
  validateStrictTrackingEndpointUrl,
} from '../../services/m2ChildTrackingContract';
import { m2ChildTrackingConnector } from '../../services/m2ChildTrackingConnector';
import { m2UniversalChildTrackingApiProvider } from '../../services/m2UniversalChildTrackingApiProvider';
import { m2UniversalChildTrackingEngine } from '../../services/m2UniversalChildTrackingEngine';
import {
  UNIVERSAL_CHILD_TRACKING_CONNECTOR_ID,
  UNIVERSAL_CHILD_TRACKING_DISPLAY_NAME,
  m2UniversalChildTrackingConnector,
} from '../../services/m2UniversalChildTrackingConnector';

interface M2UniversalChildTrackingConnectorProps {
  appName?: string;
  appRegistrationId?: string;
  packageIdentity?: string;
  isAdminUser?: boolean;
  onConfigSaved?: (config: UniversalConnectorConfig) => void;
}

export const M2UniversalChildTrackingConnector: React.FC<M2UniversalChildTrackingConnectorProps> = ({
  appName = 'M2 Child Node Application',
  appRegistrationId,
  packageIdentity,
  isAdminUser = true,
  onConfigSaved,
}) => {
  const [config, setConfig] = useState<UniversalConnectorConfig>(() =>
    m2UniversalChildTrackingConnector.getDefaultConnectorConfig(appName, appRegistrationId, packageIdentity)
  );
  const [apiIdentifier, setApiIdentifier] = useState<string>(() =>
    config.appRegistrationId ? `M2-API-${config.appRegistrationId}` : 'M2-FATHER-TRACKING-API'
  );
  const [apiVersion, setApiVersion] = useState<string>(CANONICAL_TRACKING_API_VERSION);
  const [importJsonText, setImportJsonText] = useState<string>('');
  const [connectionStatus, setConnectionStatus] = useState<ChildAppConnectionPhaseStatus>(() =>
    config.apiEndpoint ? 'CONFIGURED' : 'NOT CONFIGURED'
  );
  const [guardianEmail, setGuardianEmail] = useState('amina.bello@family-m2.example');
  const [guardianName, setGuardianName] = useState('Amina Bello');
  const [childName, setChildName] = useState('Child Node Profile');
  const [deviceName, setDeviceName] = useState(`${appName} Device`);
  const [isTesting, setIsTesting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const envClassification = classifyTrackingEndpointEnvironment(config.apiEndpoint);

  useEffect(() => {
    const syncLatest = () => {
      setConfig(
        m2UniversalChildTrackingConnector.getDefaultConnectorConfig(
          appName,
          appRegistrationId || config.appRegistrationId,
          packageIdentity
        )
      );
    };
    const unsub = m2UniversalChildTrackingApiProvider.subscribe(syncLatest);
    return unsub;
  }, [appName, appRegistrationId, packageIdentity]);

  const showStatus = (ok: boolean, text: string) => {
    setFeedback({ ok, text });
    setTimeout(() => setFeedback(null), 5000);
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const strictCheck = validateStrictTrackingEndpointUrl(config.apiEndpoint, true);
    if (!strictCheck.valid) {
      setConnectionStatus('INVALID CONFIGURATION');
      showStatus(false, strictCheck.reason || 'Invalid API endpoint URL.');
      return;
    }
    const res = m2UniversalChildTrackingConnector.saveConfiguration(config, isAdminUser);
    if (res.success) {
      setConfig(res.config);
      setConnectionStatus('CONFIGURED');
      onConfigSaved?.(res.config);
      showStatus(true, 'Connector URL & identity saved securely. Click Connect / Test Connection to verify.');
    } else {
      setConnectionStatus('INVALID CONFIGURATION');
      showStatus(false, res.error || 'Unable to save configuration.');
    }
  };

  const runLiveHandshake = async (targetUrl: string, targetApiId: string, targetVer: string, targetAppId: string) => {
    setConnectionStatus('CONNECTING');
    setIsTesting(true);
    try {
      const liveUrl =
        typeof window !== 'undefined' &&
        (targetUrl.startsWith('/') || targetUrl.includes('m2-master.internal'))
          ? `${window.location.origin}/api/m2-child-tracking`
          : targetUrl;

      const client = m2ChildTrackingConnector.createClient({
        apiEndpoint: liveUrl,
        apiIdentifier: targetApiId,
        apiVersion: targetVer,
        appRegistrationId: targetAppId,
        appName: config.appName,
        packageIdentity: config.packageIdentity,
      });
      const token = m2UniversalChildTrackingApiProvider.getEphemeralAccessTokenForApp(targetAppId);
      const result = await client.connectToM2Master({ accessToken: token });
      setConnectionStatus(result.connectionStatus);
      setConfig((prev) => ({
        ...prev,
        connectionHealthy: result.connectionStatus === 'CONNECTED',
        lastConnectionTestAt: result.validatedAt,
      }));
      showStatus(
        result.success,
        `${result.connectionStatus}: ${result.message} (${result.latencyMs}ms)`
      );
    } finally {
      setIsTesting(false);
    }
  };

  const handleTestConnection = async () => {
    const strictCheck = validateStrictTrackingEndpointUrl(config.apiEndpoint, true);
    if (!strictCheck.valid) {
      setConnectionStatus('INVALID CONFIGURATION');
      showStatus(false, strictCheck.reason || 'Invalid API URL.');
      return;
    }
    await runLiveHandshake(
      strictCheck.normalizedUrl,
      apiIdentifier,
      apiVersion,
      config.appRegistrationId
    );
  };

  const handleImportConfiguration = async () => {
    const parsed = parseTrackingApiConfigurationInput(importJsonText, { requireHttpsTls: true });
    if (!parsed.valid || !parsed.contract) {
      setConnectionStatus('INVALID CONFIGURATION');
      showStatus(false, parsed.error || 'Invalid API configuration JSON.');
      return;
    }
    const c = parsed.contract;
    const nextAppId =
      c.appRegistrationId && c.appRegistrationId !== 'UNASSIGNED_CHILD_APP'
        ? c.appRegistrationId
        : config.appRegistrationId;
    const nextConfig: UniversalConnectorConfig = {
      ...config,
      apiEndpoint: c.baseUrl,
      appRegistrationId: nextAppId,
      usingDefaultEndpoint:
        c.baseUrl === m2UniversalChildTrackingApiProvider.getApiConfig().defaultEndpoint,
    };
    setConfig(nextConfig);
    setApiIdentifier(c.apiIdentifier);
    setApiVersion(c.apiVersion);
    m2UniversalChildTrackingConnector.saveConfiguration(nextConfig, isAdminUser);
    await runLiveHandshake(c.baseUrl, c.apiIdentifier, c.apiVersion, nextAppId);
  };

  const handleCompleteEnrollmentAndGuardianAuth = () => {
    const res = m2UniversalChildTrackingApiProvider.runCompleteSevenStepEnrollment({
      appName: config.appName,
      packageIdentity: config.packageIdentity,
      childDisplayName: childName,
      familyScopeId: config.familyScopeId || undefined,
      guardianFullName: guardianName,
      guardianEmail,
      deviceName,
      permissions: {
        foregroundGps: true,
        backgroundLocation: config.permissions.osLocationPermission === 'granted',
        osLocationPermission: config.permissions.osLocationPermission === 'prompt' ? 'granted' : config.permissions.osLocationPermission,
        onlineStatusTelemetry: true,
        lastSeenTelemetry: true,
      },
    });

    if (res.success && res.app && res.device && res.guardian && res.enrollment) {
      const updated: UniversalConnectorConfig = {
        ...config,
        enabled: true,
        appRegistrationId: res.app.appRegistrationId,
        enrollmentId: res.enrollment.enrollmentId,
        enrollmentStatus: res.enrollment.status,
        guardianId: res.guardian.guardianId,
        guardianAuthenticated: true,
        deviceId: res.device.deviceId,
        devicePaired: true,
        childId: res.device.childId,
        familyScopeId: res.device.familyScopeId,
        permissions: res.device.permissions,
        syncStatus: 'ACTIVE',
        connectionHealthy: true,
        lastSyncAt: res.device.lastSyncAt,
      };
      m2UniversalChildTrackingConnector.saveConfiguration(updated, isAdminUser);
      setConfig(updated);
      showStatus(true, `7-Step enrollment completed: App ${res.app.appRegistrationId}, Device ${res.device.deviceId}.`);
    } else {
      showStatus(false, res.error || 'Enrollment could not be completed.');
    }
  };

  const handlePermissionToggle = (field: 'foregroundGps' | 'backgroundLocation' | 'onlineStatusTelemetry' | 'lastSeenTelemetry') => {
    const nextVal = !config.permissions[field];
    const nextPerms = {
      ...config.permissions,
      [field]: nextVal,
    };

    if (config.deviceId && config.guardianId) {
      const res = m2UniversalChildTrackingConnector.syncDevicePermissions(
        config.deviceId,
        config.guardianId,
        nextPerms
      );
      if (res.success && res.permissions) {
        setConfig({ ...config, permissions: res.permissions });
        if (field === 'backgroundLocation' && nextVal && !res.permissions.backgroundLocation) {
          showStatus(false, 'Background location blocked until OS-level location permission is granted.');
        } else {
          showStatus(true, 'Tracking permissions updated under guardian authorization.');
        }
        return;
      }
      showStatus(false, res.error || 'Permission update rejected.');
      return;
    }

    setConfig({ ...config, permissions: nextPerms });
  };

  const handleOsPermissionChange = (osState: OsLocationPermissionState) => {
    const nextPerms = {
      ...config.permissions,
      osLocationPermission: osState,
      backgroundLocation: osState === 'granted' ? config.permissions.backgroundLocation : false,
    };
    if (config.deviceId && config.guardianId) {
      const res = m2UniversalChildTrackingConnector.syncDevicePermissions(
        config.deviceId,
        config.guardianId,
        nextPerms
      );
      if (res.success && res.permissions) {
        setConfig({ ...config, permissions: res.permissions });
        return;
      }
    }
    setConfig({ ...config, permissions: nextPerms });
  };

  const handleSyncGpsNow = () => {
    if (!config.deviceId) {
      showStatus(false, 'Complete device enrollment & pairing before synchronizing GPS.');
      return;
    }
    const token = m2UniversalChildTrackingApiProvider.getEphemeralAccessTokenForApp(config.appRegistrationId);
    if (!token) {
      showStatus(false, 'No active scoped access token. Re-enroll or check revocation status.');
      return;
    }
    setIsSyncing(true);
    try {
      const gpsRes = m2UniversalChildTrackingEngine.recordGpsLocationUpdate({
        appRegistrationId: config.appRegistrationId,
        deviceId: config.deviceId,
        accessToken: token,
        latitude: 12.0022 + (Math.random() - 0.5) * 0.01,
        longitude: 8.5920 + (Math.random() - 0.5) * 0.01,
        accuracyMeters: 6.2,
        captureMode: 'FOREGROUND_GPS',
        osPermissionState: config.permissions.osLocationPermission,
      });
      if (gpsRes.success && gpsRes.location) {
        setConfig({
          ...config,
          syncStatus: 'ACTIVE',
          lastSyncAt: gpsRes.location.syncedAt,
        });
        showStatus(true, `GPS synchronized (${gpsRes.location.latitude}, ${gpsRes.location.longitude}).`);
      } else {
        showStatus(false, gpsRes.error || 'GPS synchronization blocked.');
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDisconnectRevoke = () => {
    const res = m2UniversalChildTrackingConnector.disconnectAndRevoke(
      config.appRegistrationId,
      guardianEmail || 'mm.yongcoder@gmail.com'
    );
    if (res.success) {
      setConfig({
        ...config,
        enabled: false,
        syncStatus: 'REVOKED',
        connectionHealthy: false,
      });
      showStatus(true, `Access revoked for ${config.appRegistrationId}. Device tracking detached.`);
    } else {
      showStatus(false, res.error || 'Failed to revoke connector access.');
    }
  };

  return (
    <section
      id="m2UniversalChildTrackingConnector"
      data-connector-id={UNIVERSAL_CHILD_TRACKING_CONNECTOR_ID}
      className="rounded-xl border border-slate-800 bg-slate-900/95 p-5 space-y-5"
    >
      {/* Connector Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 shrink-0">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              {UNIVERSAL_CHILD_TRACKING_DISPLAY_NAME}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 font-mono">
              m2ChildTrackingConnector · {UNIVERSAL_CHILD_TRACKING_CONNECTOR_ID} · Zero Master Secrets
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-[11px] font-mono text-amber-300">
            {envClassification.environmentLabel}
          </span>
          <span
            className={`text-xs font-mono font-semibold ${
              config.syncStatus === 'REVOKED' || connectionStatus === 'INVALID CONFIGURATION' || connectionStatus === 'CONNECTION FAILED'
                ? 'text-rose-400'
                : connectionStatus === 'CONNECTED'
                ? 'text-emerald-400'
                : 'text-amber-300'
            }`}
          >
            {config.syncStatus === 'REVOKED' ? 'AUTHORIZATION REQUIRED' : connectionStatus}
          </span>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
            feedback.ok
              ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-200'
              : 'border-rose-500/40 bg-rose-950/40 text-rose-200'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* OPTION A — Connect with API URL + API Identifier */}
      <form onSubmit={handleSaveConfig} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
            <span>Option A · M2 Tracking API URL</span>
            <span className="text-[11px] font-mono text-amber-300">
              {envClassification.environmentLabel}
            </span>
          </label>
          <input
            type="text"
            value={config.apiEndpoint}
            disabled={!isAdminUser}
            onChange={(e) => {
              setConnectionStatus('CONFIGURED');
              setConfig({
                ...config,
                apiEndpoint: e.target.value,
                connectionHealthy: false,
                usingDefaultEndpoint:
                  e.target.value.trim() ===
                  m2UniversalChildTrackingApiProvider.getApiConfig().defaultEndpoint,
              });
            }}
            className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-mono text-slate-100 focus:border-cyan-500 focus:outline-none disabled:opacity-60"
            placeholder="https://your-authorized-m2-api-domain/api/m2-child-tracking"
          />
          <p className="text-[11px] text-slate-400">
            HTTPS URL only. JSON configuration pasted here will be rejected.
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
            <span>API Identifier & Child App ID</span>
            <span className="text-[11px] font-mono text-cyan-300">v{apiVersion}</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={apiIdentifier}
              onChange={(e) => setApiIdentifier(e.target.value)}
              placeholder="M2-API-..."
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-mono text-cyan-300 focus:border-cyan-500 focus:outline-none"
            />
            <input
              type="text"
              value={config.appRegistrationId}
              onChange={(e) => setConfig({ ...config, appRegistrationId: e.target.value })}
              placeholder="M2-CA-..."
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-mono text-slate-200 focus:border-cyan-500 focus:outline-none"
            />
          </div>
          <p className="text-[11px] text-slate-400">
            Package: <span className="font-mono text-slate-300">{config.packageIdentity}</span>
          </p>
        </div>

        {/* OPTION B — Import M2-Generated JSON Configuration */}
        <div className="md:col-span-2 rounded-lg border border-slate-800 bg-slate-950/70 p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-200">
              Option B · Import M2 API Configuration (Paste JSON Configuration)
            </label>
            <button
              type="button"
              onClick={handleImportConfiguration}
              disabled={isTesting}
              className="px-3 py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/50 text-cyan-200 text-xs font-medium cursor-pointer"
            >
              Parse Config & Verify Connection
            </button>
          </div>
          <textarea
            rows={2}
            value={importJsonText}
            onChange={(e) => setImportJsonText(e.target.value)}
            placeholder='{"apiIdentifier":"M2-API-...","apiVersion":"4.0.0-M2FT","baseUrl":"https://..."}'
            className="w-full rounded-lg border border-slate-800 bg-slate-950 p-2 text-[11px] font-mono text-slate-200 focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div className="md:col-span-2 flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save URL Configuration</span>
          </button>

          <button
            type="button"
            onClick={handleTestConnection}
            disabled={isTesting}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
            <span>{isTesting ? 'CONNECTING...' : 'CONNECT TO M2 MASTER'}</span>
          </button>

          <button
            type="button"
            onClick={handleSyncGpsNow}
            disabled={isSyncing}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-medium text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span>{isSyncing ? 'Syncing GPS...' : 'Sync GPS Telemetry'}</span>
          </button>

          <button
            type="button"
            onClick={handleDisconnectRevoke}
            className="px-4 py-2 rounded-lg bg-rose-950/60 hover:bg-rose-900 border border-rose-500/40 text-rose-200 font-medium text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ml-auto"
          >
            <Unplug className="w-3.5 h-3.5 text-rose-400" />
            <span>Disconnect / Revoke Access</span>
          </button>
        </div>
      </form>

      {/* 3 & 4: Secure Enrollment / Pairing & Parent/Guardian Authentication */}
      <div className="border-t border-slate-800 pt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-cyan-400" />
              <span>Parent / Guardian Authentication & Pairing</span>
            </h4>
            <span className="text-[11px] font-mono text-slate-400">
              {config.enrollmentStatus}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={guardianName}
              onChange={(e) => setGuardianName(e.target.value)}
              placeholder="Guardian Full Name"
              className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
            />
            <input
              type="email"
              value={guardianEmail}
              onChange={(e) => setGuardianEmail(e.target.value)}
              placeholder="Guardian Email"
              className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
            />
            <input
              type="text"
              value={childName}
              onChange={(e) => setChildName(e.target.value)}
              placeholder="Child Display Name"
              className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
            />
            <input
              type="text"
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              placeholder="Authorized Device Name"
              className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleCompleteEnrollmentAndGuardianAuth}
            className="w-full py-2 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>Authenticate Guardian & Complete 7-Step Enrollment Pairing</span>
          </button>
        </div>

        {/* 7 & 8: Tracking Permission Status & Synchronization Status */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Tracking Permission & Synchronization Status</span>
            </h4>
            <span className="text-[11px] font-mono tabular-nums text-slate-400">
              {config.lastSyncAt ? `Last sync ${config.lastSyncAt.slice(11, 19)} UTC` : 'Not synced yet'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => handlePermissionToggle('foregroundGps')}
              className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                config.permissions.foregroundGps
                  ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                  : 'border-slate-800 bg-slate-950 text-slate-400'
              }`}
            >
              <div className="font-medium">Foreground GPS</div>
              <div className="text-[11px] font-mono">
                {config.permissions.foregroundGps ? 'APPROVED' : 'DENIED'}
              </div>
            </button>

            <button
              type="button"
              onClick={() => handlePermissionToggle('backgroundLocation')}
              className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                config.permissions.backgroundLocation
                  ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                  : 'border-slate-800 bg-slate-950 text-slate-400'
              }`}
            >
              <div className="font-medium">Background GPS</div>
              <div className="text-[11px] font-mono">
                {config.permissions.backgroundLocation ? 'PERMITTED' : 'OS-GATED / OFF'}
              </div>
            </button>

            <button
              type="button"
              onClick={() => handlePermissionToggle('onlineStatusTelemetry')}
              className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                config.permissions.onlineStatusTelemetry
                  ? 'border-cyan-500/40 bg-cyan-950/30 text-cyan-200'
                  : 'border-slate-800 bg-slate-950 text-slate-400'
              }`}
            >
              <div className="font-medium">Online Telemetry</div>
              <div className="text-[11px] font-mono">
                {config.permissions.onlineStatusTelemetry ? 'ENABLED' : 'OFF'}
              </div>
            </button>

            <div className="px-3 py-2 rounded-lg border border-slate-800 bg-slate-950">
              <div className="font-medium text-slate-300 mb-1">OS Location State</div>
              <select
                value={config.permissions.osLocationPermission}
                onChange={(e) => handleOsPermissionChange(e.target.value as OsLocationPermissionState)}
                className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-[11px] font-mono text-slate-200 focus:outline-none"
              >
                <option value="granted">granted</option>
                <option value="prompt">prompt</option>
                <option value="denied">denied</option>
                <option value="unavailable">unavailable</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-[11px] font-mono tabular-nums pt-1 text-slate-400">
            <div className="truncate">
              Device: <span className="text-slate-200">{config.deviceId || 'Unpaired'}</span>
            </div>
            <div className="truncate">
              Guardian: <span className="text-slate-200">{config.guardianId || 'Unbound'}</span>
            </div>
            <div className="truncate">
              Sync: <span className="text-cyan-300">{config.syncStatus}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
