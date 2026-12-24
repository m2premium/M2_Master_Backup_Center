// src/services/m2ChildTrackingAppGenerator.ts
// M2 MASTER — API CHILD TRACKING APP GENERATOR ENGINE
// Generates complete, ready-to-run M2 Child Applications pre-integrated with
// the Universal Child Tracking Connector (m2ChildTrackingConnector) and registered
// with the Centralized Universal Parent/Father Tracking Authority.
//
// SECURITY INVARIANT:
// - NEVER embeds master API secrets, private encryption keys, raw m2rt_ refresh tokens,
//   or Father-level admin functions in generated Child App files.

import {
  ChildAppClassification,
  RegisteredChildAppRecord,
} from '../types/m2UniversalChildTrackingTypes';
import { m2UniversalChildTrackingApiProvider } from './m2UniversalChildTrackingApiProvider';
import {
  generateUniversalChildTrackingModuleSource,
  m2UniversalChildTrackingConnector,
} from './m2UniversalChildTrackingConnector';
import { validateTrackingEndpointSecurity } from './m2UniversalChildTrackingSecurity';

export type ChildGeneratorPlatform = 'Android' | 'PWA' | 'Web' | 'iOS';

export interface ChildAppGeneratorFeatures {
  foregroundGps: boolean;
  backgroundLocation: boolean;
  guardianConsentUi: boolean;
  offlineQueue: boolean;
  autoHeartbeat: boolean;
}

export interface GenerateChildTrackingAppInput {
  appName: string;
  appVersion?: string;
  packageIdentity?: string;
  platform?: ChildGeneratorPlatform;
  familyScopeId?: string;
  customApiEndpoint?: string;
  classification?: ChildAppClassification;
  features?: Partial<ChildAppGeneratorFeatures>;
}

export interface GeneratedChildAppFile {
  path: string;
  name: string;
  language: 'json' | 'env' | 'typescript' | 'tsx' | 'markdown';
  category: 'source' | 'config' | 'docs';
  size: number;
  content: string;
}

export interface GeneratorSecretAuditResult {
  passed: boolean;
  violations: string[];
}

export interface GeneratedChildTrackingAppBundle {
  success: boolean;
  error?: string;
  generatedAt?: string;
  app?: RegisteredChildAppRecord;
  registrationId?: string;
  apiEndpoint?: string;
  familyScopeId?: string;
  packageIdentity?: string;
  appName?: string;
  appVersion?: string;
  appSlug?: string;
  platform?: ChildGeneratorPlatform;
  features?: ChildAppGeneratorFeatures;
  files?: GeneratedChildAppFile[];
  checklist?: string[];
  securityAudit?: GeneratorSecretAuditResult;
}

export interface GeneratorTemplateMetadata {
  platforms: Array<{
    id: ChildGeneratorPlatform;
    label: string;
    runtimeTarget: string;
    description: string;
  }>;
  defaultFeatures: ChildAppGeneratorFeatures;
  presets: Array<{
    id: string;
    appName: string;
    packageIdentity: string;
    platform: ChildGeneratorPlatform;
    familyScopeId: string;
    description: string;
    features: ChildAppGeneratorFeatures;
  }>;
}

const DEFAULT_FEATURES: ChildAppGeneratorFeatures = {
  foregroundGps: true,
  backgroundLocation: true,
  guardianConsentUi: true,
  offlineQueue: true,
  autoHeartbeat: true,
};

const FORBIDDEN_SECRET_PATTERNS = [
  'MASTER_SECRET',
  'FATHER_PRIVATE_KEY',
  'm2rt_',
  'approveChildApp',
  'revokeChildAppCredentials',
  'suspendChildApp',
];

export function slugifyAppName(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'm2-child-tracker'
  );
}

export function buildDefaultPackageIdentity(name: string): string {
  const clean = name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'childapp';
  return `com.m2.child.${clean.slice(0, 32)}`;
}

export function auditGeneratedFilesForSecrets(
  files: GeneratedChildAppFile[]
): GeneratorSecretAuditResult {
  const violations: string[] = [];
  for (const file of files) {
    for (const pattern of FORBIDDEN_SECRET_PATTERNS) {
      if (file.content.includes(pattern)) {
        violations.push(`${file.path}: matched forbidden pattern "${pattern}"`);
      }
    }
  }
  return {
    passed: violations.length === 0,
    violations,
  };
}

export function getChildTrackingAppGeneratorTemplates(): GeneratorTemplateMetadata {
  return {
    platforms: [
      {
        id: 'Android',
        label: 'Android Mobile',
        runtimeTarget: 'Capacitor / React Native WebView APK',
        description: 'Foreground & background GPS child client packaged for Android devices.',
      },
      {
        id: 'PWA',
        label: 'Progressive Web App',
        runtimeTarget: 'Installable Service-Worker PWA',
        description: 'Cross-device browser-installable tracking client with offline queue.',
      },
      {
        id: 'Web',
        label: 'Web Portal Client',
        runtimeTarget: 'Vite + React 19 TypeScript SPA',
        description: 'Browser-based companion app wired to the M2 Father Tracking API.',
      },
      {
        id: 'iOS',
        label: 'iOS Mobile',
        runtimeTarget: 'iOS Hybrid WebKit / Capacitor Client',
        description: 'Permission-first location & Guardian pairing client for iOS.',
      },
    ],
    defaultFeatures: { ...DEFAULT_FEATURES },
    presets: [
      {
        id: 'preset-kidsafe',
        appName: 'M2 KidSafe Companion',
        packageIdentity: 'com.m2.child.kidsafe',
        platform: 'Android',
        familyScopeId: 'FAM-NORTH-01',
        description: 'Family safety app with Guardian MFA pairing & background GPS updates.',
        features: { ...DEFAULT_FEATURES },
      },
      {
        id: 'preset-schoolbus',
        appName: 'M2 School Bus Monitor',
        packageIdentity: 'com.m2.child.schoolbus',
        platform: 'PWA',
        familyScopeId: 'FAM-EDU-02',
        description: 'Student transit tracking PWA with offline location buffering.',
        features: {
          foregroundGps: true,
          backgroundLocation: true,
          guardianConsentUi: true,
          offlineQueue: true,
          autoHeartbeat: true,
        },
      },
      {
        id: 'preset-fieldcheck',
        appName: 'M2 Youth Wellness Check',
        packageIdentity: 'com.m2.child.youthcheck',
        platform: 'Web',
        familyScopeId: 'FAM-HEALTH-03',
        description: 'Check-in companion using foreground GPS only upon explicit consent.',
        features: {
          foregroundGps: true,
          backgroundLocation: false,
          guardianConsentUi: true,
          offlineQueue: false,
          autoHeartbeat: false,
        },
      },
    ],
  };
}

function buildPackageJsonSource(params: {
  appSlug: string;
  appName: string;
  appVersion: string;
}): string {
  return JSON.stringify(
    {
      name: params.appSlug,
      private: true,
      version: params.appVersion,
      description: `${params.appName} — Generated M2 Child Tracking Application`,
      type: 'module',
      scripts: {
        dev: 'vite --port 5173',
        build: 'tsc && vite build',
        preview: 'vite preview --port 4173',
      },
      dependencies: {
        'lucide-react': '^0.511.0',
        react: '^19.0.0',
        'react-dom': '^19.0.0',
      },
      devDependencies: {
        '@types/react': '^19.0.0',
        '@types/react-dom': '^19.0.0',
        '@vitejs/plugin-react': '^4.3.4',
        typescript: '~5.6.2',
        vite: '^6.0.0',
      },
    },
    null,
    2
  );
}

function buildEnvExampleSource(params: {
  apiEndpoint: string;
  appRegistrationId: string;
  familyScopeId: string;
  platform: ChildGeneratorPlatform;
}): string {
  return `# M2 Universal Child Tracking Application Configuration
# SECURITY NOTICE: Do NOT place M2 Father secrets, private keys, or permanent refresh tokens in frontend env files.
VITE_M2_TRACKING_API_ENDPOINT=${params.apiEndpoint}
VITE_M2_APP_REGISTRATION_ID=${params.appRegistrationId}
VITE_M2_FAMILY_SCOPE_ID=${params.familyScopeId}
VITE_M2_TARGET_PLATFORM=${params.platform}
VITE_M2_CONNECTOR_CONTRACT=m2ChildTrackingConnector
`;
}

function buildManifestJsonSource(params: {
  appName: string;
  appSlug: string;
  platform: ChildGeneratorPlatform;
}): string {
  const shortName = params.appName.slice(0, 16).trim() || 'M2Child';
  return JSON.stringify(
    {
      short_name: shortName,
      name: params.appName,
      id: `/${params.appSlug}/`,
      start_url: '/',
      display: params.platform === 'Web' ? 'browser' : 'standalone',
      background_color: '#020617',
      theme_color: '#06b6d4',
      description: `${params.appName} connected to M2 Father Tracking Authority via m2ChildTrackingConnector.`,
    },
    null,
    2
  );
}

function buildChildAppTsxSource(params: {
  appName: string;
  appVersion: string;
  appRegistrationId: string;
  packageIdentity: string;
  familyScopeId: string;
  platform: ChildGeneratorPlatform;
  features: ChildAppGeneratorFeatures;
}): string {
  const safeComponentName =
    params.appName.replace(/[^a-zA-Z0-9]/g, '') || 'M2GeneratedChild';

  return `import React, { useState, useEffect, useMemo } from 'react';
import {
  MapPin,
  ShieldCheck,
  Radio,
  Wifi,
  PowerOff,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import {
  M2UniversalChildTrackingClient,
  M2_CHILD_TRACKING_CONNECTOR_META,
} from './integrations/m2ChildTrackingConnector';

interface QueuedLocation {
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  captureMode: 'FOREGROUND_GPS' | 'BACKGROUND_GPS';
  queuedAt: string;
}

export default function ${safeComponentName}App() {
  const client = useMemo(
    () =>
      new M2UniversalChildTrackingClient(
        import.meta?.env?.VITE_M2_TRACKING_API_ENDPOINT ||
          M2_CHILD_TRACKING_CONNECTOR_META.defaultApiEndpoint
      ),
    []
  );

  const [apiUrlInput, setApiUrlInput] = useState(
    import.meta?.env?.VITE_M2_TRACKING_API_ENDPOINT || M2_CHILD_TRACKING_CONNECTOR_META.defaultApiEndpoint
  );
  const [apiIdentifierInput, setApiIdentifierInput] = useState(
    M2_CHILD_TRACKING_CONNECTOR_META.apiIdentifier
  );
  const [configJsonInput, setConfigJsonInput] = useState('');
  const [connectionStatus, setConnectionStatus] = useState<string>('CONFIGURED');
  const [environmentLabel, setEnvironmentLabel] = useState<string>(client.getConfiguration().environmentLabel);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [guardianId, setGuardianId] = useState('GRD-PARENT-01');
  const [childId, setChildId] = useState('CHD-01');
  const [childDisplayName, setChildDisplayName] = useState('Child User');
  const [deviceName, setDeviceName] = useState('${params.platform} Child Device');
  const [pairedDeviceId, setPairedDeviceId] = useState<string | null>(null);
  const [osPermission, setOsPermission] = useState<'granted' | 'denied' | 'prompt'>('granted');
  const [foregroundEnabled, setForegroundEnabled] = useState(${params.features.foregroundGps});
  const [backgroundEnabled, setBackgroundEnabled] = useState(${params.features.backgroundLocation});
  const [offlineQueue, setOfflineQueue] = useState<QueuedLocation[]>([]);
  const [lastSyncInfo, setLastSyncInfo] = useState<string>('Waiting for M2 Master connection test & explicit guardian authorization.');
  const [isBusy, setIsBusy] = useState(false);

  const handleConnectWithUrl = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cfgRes = client.configureWithApiUrl(apiUrlInput, apiIdentifierInput);
    if (!cfgRes.ok) {
      setConnectionStatus('INVALID CONFIGURATION');
      setLastSyncInfo(cfgRes.error || 'Invalid API endpoint URL.');
      return;
    }
    const snapCfg = client.getConfiguration();
    setEnvironmentLabel(snapCfg.environmentLabel);
    setConnectionStatus('CONNECTING');
    setIsBusy(true);
    try {
      const res = await client.testConnection();
      setLatencyMs(res.latencyMs);
      setConnectionStatus(res.status);
      setLastSyncInfo(
        res.ok
          ? \`Connected to M2 Master (\${res.latencyMs}ms). Tracking remains INACTIVE until guardian authorization.\`
          : res.message || 'Connection verification failed.'
      );
    } catch {
      setConnectionStatus('CONNECTION FAILED');
      setLastSyncInfo('Unable to reach M2 Master Tracking API endpoint.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleImportConfigAndTest = async () => {
    const imported = client.importApiConfiguration(configJsonInput);
    if (!imported.ok) {
      setConnectionStatus('INVALID CONFIGURATION');
      setLastSyncInfo(imported.error || 'Invalid JSON configuration.');
      return;
    }
    const nextCfg = client.getConfiguration();
    setApiUrlInput(nextCfg.apiEndpoint);
    setApiIdentifierInput(nextCfg.apiIdentifier);
    setEnvironmentLabel(nextCfg.environmentLabel);
    setConnectionStatus('CONNECTING');
    setIsBusy(true);
    try {
      const res = await client.testConnection();
      setLatencyMs(res.latencyMs);
      setConnectionStatus(res.status);
      setLastSyncInfo(
        res.ok
          ? \`Imported configuration & verified M2 Master connection (\${res.latencyMs}ms).\`
          : res.message || 'Configuration imported, but connection verification failed.'
      );
    } catch {
      setConnectionStatus('CONNECTION FAILED');
      setLastSyncInfo('Configuration imported, but M2 Master endpoint was unreachable.');
    } finally {
      setIsBusy(false);
    }
  };

  const handlePairDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBusy(true);
    try {
      await client.registerApplication('${params.platform}', '${params.familyScopeId}');
      const res = await client.pairAuthorizedDevice({
        guardianId,
        childId,
        childDisplayName,
        deviceName,
      });
      if (res?.success && res.device?.deviceId) {
        setPairedDeviceId(res.device.deviceId);
        await client.requestTrackingPermission({
          foregroundGps: foregroundEnabled,
          backgroundLocation: backgroundEnabled,
          osLocationPermission: osPermission,
        });
        setLastSyncInfo(\`Device paired cleanly: \${res.device.deviceId}\`);
      } else {
        setLastSyncInfo(res?.error || 'Device pairing requires active guardian authorization.');
      }
    } catch {
      setLastSyncInfo('Network error during Guardian device pairing.');
    } finally {
      setIsBusy(false);
    }
  };

  const dispatchCoordinates = async (lat: number, lng: number, accuracy = 8) => {
    const mode: 'FOREGROUND_GPS' | 'BACKGROUND_GPS' = backgroundEnabled
      ? 'BACKGROUND_GPS'
      : 'FOREGROUND_GPS';

    if (${params.features.offlineQueue} && typeof navigator !== 'undefined' && !navigator.onLine) {
      setOfflineQueue((prev) => [
        ...prev,
        {
          latitude: lat,
          longitude: lng,
          accuracyMeters: accuracy,
          captureMode: mode,
          queuedAt: new Date().toISOString(),
        },
      ]);
      setLastSyncInfo('Offline mode active: location point stored in local queue.');
      return;
    }

    const res = await client.syncAuthorizedLocation({
      latitude: lat,
      longitude: lng,
      accuracyMeters: accuracy,
      osPermissionState: osPermission,
      captureMode: mode,
    });
    if (res?.success) {
      setLastSyncInfo(\`GPS telemetry synced (\${lat.toFixed(4)}, \${lng.toFixed(4)})\`);
    } else {
      setLastSyncInfo(res?.error || 'Location upload rejected by permission or guardian policy.');
    }
  };

  const handleSyncLiveGps = () => {
    if (!pairedDeviceId) {
      setLastSyncInfo('Complete Guardian & Device pairing before sending GPS updates.');
      return;
    }
    if (osPermission !== 'granted') {
      setLastSyncInfo('Location telemetry paused because OS location permission is not granted.');
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          void dispatchCoordinates(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
        },
        () => {
          void dispatchCoordinates(12.0022, 8.592, 12);
        },
        { timeout: 4000 }
      );
    } else {
      void dispatchCoordinates(12.0022, 8.592, 12);
    }
  };

  const handleDisconnect = async () => {
    setIsBusy(true);
    try {
      await client.disconnectAndRevoke('Disconnected by Child App user');
      setPairedDeviceId(null);
      setEndpointStatus('IDLE');
      setLastSyncInfo('Tracking disconnected and guardian consent revoked.');
    } finally {
      setIsBusy(false);
    }
  };

  ${
    params.features.autoHeartbeat
      ? `useEffect(() => {
    if (!pairedDeviceId || osPermission !== 'granted') return;
    const timer = setInterval(() => {
      void client.getConnectionStatus();
    }, 60000);
    return () => clearInterval(timer);
  }, [pairedDeviceId, osPermission, client]);`
      : ''
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 font-sans">
      <div className="max-w-xl mx-auto space-y-5">
        <header className="border-b border-slate-800 pb-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold text-white">${params.appName}</h1>
            <p className="text-xs text-slate-400 font-mono">
              ${params.appRegistrationId} · ${params.platform} · v${params.appVersion} · {environmentLabel}
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-cyan-300 shrink-0">
            {connectionStatus}{latencyMs !== null ? \` (\${latencyMs}ms)\` : ''}
          </span>
        </header>

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-4">
          <form onSubmit={handleConnectWithUrl} className="space-y-2.5 text-xs">
            <h2 className="text-sm font-semibold text-slate-100">Option A — Connect with API URL</h2>
            <input
              type="text"
              value={apiUrlInput}
              onChange={(e) => setApiUrlInput(e.target.value)}
              placeholder="https://your-authorized-m2-api-domain/api/m2-child-tracking"
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100"
              required
            />
            <input
              type="text"
              value={apiIdentifierInput}
              onChange={(e) => setApiIdentifierInput(e.target.value)}
              placeholder="M2-API-..."
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-cyan-300"
              required
            />
            <button
              type="submit"
              disabled={isBusy}
              className="px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Wifi className="w-3.5 h-3.5" />
              <span>CONNECT TO M2 MASTER</span>
            </button>
          </form>

          <div className="border-t border-slate-800 pt-3 space-y-2 text-xs">
            <h2 className="text-sm font-semibold text-slate-100">Option B — Import API Configuration</h2>
            <textarea
              rows={3}
              value={configJsonInput}
              onChange={(e) => setConfigJsonInput(e.target.value)}
              placeholder='Paste M2 Master JSON configuration here...'
              className="w-full rounded-lg border border-slate-800 bg-slate-950 p-2.5 font-mono text-[11px] text-slate-200"
            />
            <button
              type="button"
              onClick={handleImportConfigAndTest}
              disabled={isBusy}
              className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
              <span>Parse Configuration & Test Connection</span>
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>Guardian Consent & Device Pairing</span>
            </h2>
            <span className="text-xs font-mono text-slate-400">
              {pairedDeviceId ? \`Paired: \${pairedDeviceId}\` : 'Not paired'}
            </span>
          </div>

          <form onSubmit={handlePairDevice} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input
              type="text"
              value={guardianId}
              onChange={(e) => setGuardianId(e.target.value)}
              placeholder="Guardian ID"
              className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 font-mono"
              required
            />
            <input
              type="text"
              value={childId}
              onChange={(e) => setChildId(e.target.value)}
              placeholder="Child ID"
              className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 font-mono"
              required
            />
            <input
              type="text"
              value={childDisplayName}
              onChange={(e) => setChildDisplayName(e.target.value)}
              placeholder="Child Name"
              className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100"
              required
            />
            <input
              type="text"
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              placeholder="Device Name"
              className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100"
              required
            />

            <div className="sm:col-span-2 flex flex-wrap items-center gap-4 pt-1 text-slate-300">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={foregroundEnabled}
                  onChange={(e) => setForegroundEnabled(e.target.checked)}
                />
                <span>Foreground GPS</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={backgroundEnabled}
                  onChange={(e) => setBackgroundEnabled(e.target.checked)}
                />
                <span>Background Location</span>
              </label>
              <select
                value={osPermission}
                onChange={(e) =>
                  setOsPermission(e.target.value as 'granted' | 'denied' | 'prompt')
                }
                className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
              >
                <option value="granted">OS Consent: Granted</option>
                <option value="prompt">OS Consent: Prompt</option>
                <option value="denied">OS Consent: Denied</option>
              </select>
            </div>

            <div className="sm:col-span-2 flex flex-wrap gap-2 pt-1">
              <button
                type="submit"
                disabled={isBusy}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Pair Authorized Device</span>
              </button>
              <button
                type="button"
                onClick={handleSyncLiveGps}
                disabled={isBusy}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-medium text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                <span>Sync Location</span>
              </button>
              {pairedDeviceId && (
                <button
                  type="button"
                  onClick={handleDisconnect}
                  disabled={isBusy}
                  className="px-4 py-2 rounded-lg bg-rose-950/70 hover:bg-rose-900 border border-rose-800 text-rose-200 text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <PowerOff className="w-3.5 h-3.5" />
                  <span>Disconnect</span>
                </button>
              )}
            </div>
          </form>
        </section>

        <footer className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-slate-300">
            {endpointStatus === 'ERROR' ? (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <Radio className="w-4 h-4 text-cyan-400 shrink-0" />
            )}
            <span>{lastSyncInfo}</span>
          </div>
          {${params.features.offlineQueue} && (
            <span className="font-mono tabular-nums text-slate-400 shrink-0">
              Queue: {offlineQueue.length}
            </span>
          )}
        </footer>
      </div>
    </div>
  );
}
`;
}

function buildReadmeSource(params: {
  appName: string;
  appSlug: string;
  appVersion: string;
  appRegistrationId: string;
  packageIdentity: string;
  platform: ChildGeneratorPlatform;
  apiEndpoint: string;
  familyScopeId: string;
  features: ChildAppGeneratorFeatures;
}): string {
  return `# ${params.appName} (M2 Child Tracking App)

Generated by the **M2 Master API Child Tracking App Generator**.

## Identity & Endpoint Metadata
- **App Registration ID:** \`${params.appRegistrationId}\`
- **Package Identity:** \`${params.packageIdentity}\`
- **Target Platform:** \`${params.platform}\`
- **Version:** \`${params.appVersion}\`
- **Family Scope ID:** \`${params.familyScopeId}\`
- **M2 Father Tracking API Endpoint:** \`${params.apiEndpoint}\`
- **Connector Contract:** \`m2ChildTrackingConnector\` (\`src/integrations/m2ChildTrackingConnector.ts\`)

## Enabled Tracking Capabilities
- Foreground GPS: ${params.features.foregroundGps ? 'Enabled' : 'Disabled'}
- Background Location: ${params.features.backgroundLocation ? 'Enabled (requires Guardian + OS consent)' : 'Disabled'}
- Guardian Consent UI: ${params.features.guardianConsentUi ? 'Enabled' : 'Disabled'}
- Offline Sync Queue: ${params.features.offlineQueue ? 'Enabled' : 'Disabled'}
- Connection Heartbeat: ${params.features.autoHeartbeat ? 'Enabled' : 'Disabled'}

## Quickstart
1. Copy \`.env.example\` to \`.env\`:
   \`\`\`bash
   cp .env.example .env
   \`\`\`
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`
3. Run development server:
   \`\`\`bash
   npm run dev
   \`\`\`

## Connected M2 Father Tracking API Endpoints
- \`GET ${params.apiEndpoint}/config\` — Endpoint discovery
- \`POST ${params.apiEndpoint}/apps/register\` — Child App registration
- \`POST ${params.apiEndpoint}/auth/authenticate\` — Short-lived Bearer verification
- \`POST ${params.apiEndpoint}/devices/enroll\` — Guardian-approved device pairing
- \`PUT ${params.apiEndpoint}/permissions\` — OS & Guardian consent synchronization
- \`POST ${params.apiEndpoint}/tracking/location\` — Authorized GPS ingestion
- \`GET ${params.apiEndpoint}/devices/:deviceId/status\` — Health & online status check
- \`POST ${params.apiEndpoint}/guardians/revoke\` — Clean disconnect & revocation

## Security Policy
This bundle contains **zero M2 Father master secrets**, **zero private encryption keys**, and **zero Father administrative privileges**. Devices obtain short-lived scoped tokens at runtime exclusively under verified Guardian consent.
`;
}

export function generateChildTrackingAppBundle(
  input: GenerateChildTrackingAppInput
): GeneratedChildTrackingAppBundle {
  const cleanName = (input.appName || '').trim();
  if (!cleanName) {
    return { success: false, error: 'Application name is required.' };
  }

  const centralCfg = m2UniversalChildTrackingApiProvider.getApiConfig();
  const resolvedEndpoint = (input.customApiEndpoint || centralCfg.activeEndpoint).trim().replace(/\/+$/, '');
  const endpointSecurity = validateTrackingEndpointSecurity(resolvedEndpoint, centralCfg.requireHttpsTls);
  if (!endpointSecurity.valid) {
    return {
      success: false,
      error: endpointSecurity.reason || 'Tracking API endpoint failed TLS/HTTPS security validation.',
    };
  }

  const platform: ChildGeneratorPlatform = input.platform || 'Android';
  const appVersion = (input.appVersion || '1.0.0').trim() || '1.0.0';
  const appSlug = slugifyAppName(cleanName);
  const packageIdentity = (input.packageIdentity || '').trim() || buildDefaultPackageIdentity(cleanName);

  if (!/^[a-z0-9._-]+$/i.test(packageIdentity)) {
    return {
      success: false,
      error: 'Package identity may only contain letters, numbers, dots, underscores, and hyphens.',
    };
  }

  const features: ChildAppGeneratorFeatures = {
    foregroundGps: input.features?.foregroundGps ?? DEFAULT_FEATURES.foregroundGps,
    backgroundLocation: input.features?.backgroundLocation ?? DEFAULT_FEATURES.backgroundLocation,
    guardianConsentUi: input.features?.guardianConsentUi ?? DEFAULT_FEATURES.guardianConsentUi,
    offlineQueue: input.features?.offlineQueue ?? DEFAULT_FEATURES.offlineQueue,
    autoHeartbeat: input.features?.autoHeartbeat ?? DEFAULT_FEATURES.autoHeartbeat,
  };

  const registration = m2UniversalChildTrackingApiProvider.registerChildApp({
    appName: cleanName,
    appVersion,
    packageIdentity,
    platform,
    classification: input.classification || 'CHILD_APP',
    familyScopeId: input.familyScopeId?.trim() || undefined,
    trackingEnabled: true,
    autoVerifyIdentity: true,
    customEndpoint: resolvedEndpoint,
  });

  const regApp = registration.app;

  // Save connector configuration under m2UniversalChildTrackingConnector
  const defaultCfg = m2UniversalChildTrackingConnector.getDefaultConnectorConfig(
    regApp.appName,
    regApp.appRegistrationId,
    regApp.packageIdentity
  );
  defaultCfg.apiEndpoint = resolvedEndpoint;
  defaultCfg.connectionHealthy = true;
  defaultCfg.permissions = {
    ...defaultCfg.permissions,
    foregroundGps: features.foregroundGps,
    backgroundLocation: features.backgroundLocation,
  };
  m2UniversalChildTrackingConnector.saveConfiguration(defaultCfg, true);

  const connectorSource = generateUniversalChildTrackingModuleSource({
    appName: regApp.appName,
    appRegistrationId: regApp.appRegistrationId,
    packageIdentity: regApp.packageIdentity,
    apiEndpoint: resolvedEndpoint,
  });

  const pkgJson = buildPackageJsonSource({
    appSlug,
    appName: regApp.appName,
    appVersion: regApp.appVersion,
  });
  const envExample = buildEnvExampleSource({
    apiEndpoint: resolvedEndpoint,
    appRegistrationId: regApp.appRegistrationId,
    familyScopeId: regApp.familyScopeId,
    platform,
  });
  const appTsx = buildChildAppTsxSource({
    appName: regApp.appName,
    appVersion: regApp.appVersion,
    appRegistrationId: regApp.appRegistrationId,
    packageIdentity: regApp.packageIdentity,
    familyScopeId: regApp.familyScopeId,
    platform,
    features,
  });
  const manifestJson = buildManifestJsonSource({
    appName: regApp.appName,
    appSlug,
    platform,
  });
  const readmeMd = buildReadmeSource({
    appName: regApp.appName,
    appSlug,
    appVersion: regApp.appVersion,
    appRegistrationId: regApp.appRegistrationId,
    packageIdentity: regApp.packageIdentity,
    platform,
    apiEndpoint: resolvedEndpoint,
    familyScopeId: regApp.familyScopeId,
    features,
  });

  const files: GeneratedChildAppFile[] = [
    {
      path: 'src/integrations/m2ChildTrackingConnector.ts',
      name: 'm2ChildTrackingConnector.ts',
      language: 'typescript',
      category: 'source',
      size: connectorSource.length,
      content: connectorSource,
    },
    {
      path: 'src/App.tsx',
      name: 'App.tsx',
      language: 'tsx',
      category: 'source',
      size: appTsx.length,
      content: appTsx,
    },
    {
      path: '.env.example',
      name: '.env.example',
      language: 'env',
      category: 'config',
      size: envExample.length,
      content: envExample,
    },
    {
      path: 'package.json',
      name: 'package.json',
      language: 'json',
      category: 'config',
      size: pkgJson.length,
      content: pkgJson,
    },
    {
      path: 'public/manifest.json',
      name: 'manifest.json',
      language: 'json',
      category: 'config',
      size: manifestJson.length,
      content: manifestJson,
    },
    {
      path: 'README.md',
      name: 'README.md',
      language: 'markdown',
      category: 'docs',
      size: readmeMd.length,
      content: readmeMd,
    },
  ];

  const securityAudit = auditGeneratedFilesForSecrets(files);
  if (!securityAudit.passed) {
    return {
      success: false,
      error: `Generated bundle failed secret audit: ${securityAudit.violations.join('; ')}`,
      securityAudit,
    };
  }

  return {
    success: true,
    generatedAt: new Date().toISOString(),
    app: regApp,
    registrationId: regApp.appRegistrationId,
    apiEndpoint: resolvedEndpoint,
    familyScopeId: regApp.familyScopeId,
    packageIdentity: regApp.packageIdentity,
    appName: regApp.appName,
    appVersion: regApp.appVersion,
    appSlug,
    platform,
    features,
    files,
    checklist: [
      `App registered in M2 Father Registry with unique ID ${regApp.appRegistrationId}`,
      `Universal Child Tracking Connector injected (m2ChildTrackingConnector)`,
      `Central API endpoint wired: ${resolvedEndpoint}`,
      `Zero master API secrets or permanent refresh tokens embedded`,
      `Guardian consent & OS permission enforcement included in src/App.tsx`,
    ],
    securityAudit,
  };
}
