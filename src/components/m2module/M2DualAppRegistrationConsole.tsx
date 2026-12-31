// src/components/m2module/M2DualAppRegistrationConsole.tsx
// Unified Dual App Registration Console (Option 1: Manual + Option 2: JSON Import)
// Both options invoke the single authoritative Central Registration Engine under
// /api/m2-child-tracking/registration/*. Never logs plaintext tokens.

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileJson,
  FileUp,
  History,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  RotateCw,
  Satellite,
  ShieldAlert,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import type {
  AppRegistrationAuditRecord,
  AppRegistrationEnvironment,
  BulkImportBatchSummary,
  GeneratedApiConnectorProvisioning,
  GlobalCommunicationProtocol,
  RegisteredChildAppRecord,
} from '../../types/m2UniversalChildTrackingTypes';
import {
  APP_CATEGORIES,
  buildSampleRegistrationJson,
  JsonImportValidationReport,
  REQUIRED_MANIFEST_ORGANIZATION_NAME,
  REQUIRED_MANIFEST_OWNER_NAME,
  SUPPORTED_COMM_CAPABILITIES,
  SUPPORTED_COMM_PROTOCOLS,
  SUPPORTED_ENVIRONMENTS,
  SUPPORTED_PLATFORMS,
} from '../../services/m2DualRegistrationSchema';
import { useFatherTrackerAccess } from './M2FatherTrackerAccessGate';

type RegistrationOption = 'MANUAL' | 'JSON_IMPORT';
type SnippetTab = 'JSON' | 'JS' | 'TS';

interface M2DualAppRegistrationConsoleProps {
  onRegistered: () => Promise<void> | void;
  onNotify: (ok: boolean, message: string) => void;
  ownerAuthTokens: { sessionToken: string; csrfToken: string } | null;
  onOwnerAuthTokensChange?: (tokens: { sessionToken: string; csrfToken: string } | null) => void;
  activeOptionOverride?: RegistrationOption | null;
  onOptionChange?: (opt: RegistrationOption) => void;
}

export const M2DualAppRegistrationConsole: React.FC<M2DualAppRegistrationConsoleProps> = ({
  onRegistered,
  onNotify,
  ownerAuthTokens,
  onOwnerAuthTokensChange,
  activeOptionOverride,
  onOptionChange,
}) => {
  const { getAuthHeaders, handleUnauthorized } = useFatherTrackerAccess();
  const [option, setOption] = useState<RegistrationOption>('MANUAL');
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (activeOptionOverride) {
      setOption(activeOptionOverride);
    }
  }, [activeOptionOverride]);

  const switchOption = (next: RegistrationOption) => {
    setOption(next);
    onOptionChange?.(next);
  };

  // Option 1: Manual Form State
  const [appId, setAppId] = useState('');
  const [appName, setAppName] = useState('');
  const [packageId, setPackageId] = useState('');
  const [platform, setPlatform] = useState<RegisteredChildAppRecord['platform']>('Android');
  const [category, setCategory] = useState<string>('General');
  const [environment, setEnvironment] = useState<AppRegistrationEnvironment>('production');
  const [owner, setOwner] = useState(REQUIRED_MANIFEST_OWNER_NAME);
  const [organization, setOrganization] = useState(REQUIRED_MANIFEST_ORGANIZATION_NAME);
  const [productUrl, setProductUrl] = useState('');
  const [heartbeatInterval, setHeartbeatInterval] = useState('30');
  const [protocol, setProtocol] = useState<GlobalCommunicationProtocol>('TLS1.3_ZTR');
  const [capabilities, setCapabilities] = useState<string[]>([
    'heartbeat',
    'telemetry',
    'location_ingest',
  ]);
  const [satelliteLat, setSatelliteLat] = useState('');
  const [satelliteLng, setSatelliteLng] = useState('');
  const [manualErrors, setManualErrors] = useState<string[]>([]);
  const [manualSubmitting, setManualSubmitting] = useState(false);

  // Option 2: JSON Import State
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState<string>('');
  const [jsonText, setJsonText] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [validating, setValidating] = useState(false);
  const [validationProgress, setValidationProgress] = useState<number>(0);
  const [validationReport, setValidationReport] = useState<JsonImportValidationReport | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [importing, setImporting] = useState(false);
  const [lastBatch, setLastBatch] = useState<BulkImportBatchSummary | null>(null);

  // Provisioned API Connectors (kept strictly in JS memory — never persisted to localStorage)
  const [provisionedConnectors, setProvisionedConnectors] = useState<
    GeneratedApiConnectorProvisioning[]
  >([]);
  const [selectedConnectorIdx, setSelectedConnectorIdx] = useState(0);
  const [snippetTab, setSnippetTab] = useState<SnippetTab>('JSON');
  const [revealToken, setRevealToken] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Rotate / Revoke inline Vault unlock state
  const [pendingSecurityAction, setPendingSecurityAction] = useState<
    'rotate' | 'revoke' | null
  >(null);
  const [vaultPassword, setVaultPassword] = useState('');
  const [securityBusy, setSecurityBusy] = useState(false);

  // Audit history
  const [historyRecords, setHistoryRecords] = useState<AppRegistrationAuditRecord[]>([]);
  const [batchRecords, setBatchRecords] = useState<BulkImportBatchSummary[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch('/api/m2-child-tracking/registration/history?limit=30', {
        headers: { ...getAuthHeaders() },
        cache: 'no-store',
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (res.ok) {
        const data = await res.json();
        if (data?.success) {
          setHistoryRecords(Array.isArray(data.history) ? data.history : []);
          setBatchRecords(Array.isArray(data.batches) ? data.batches : []);
        }
      }
    } catch {
      // Non-blocking
    } finally {
      setLoadingHistory(false);
    }
  }, [getAuthHeaders, handleUnauthorized]);

  useEffect(() => {
    if (showHistory) {
      void loadHistory();
    }
  }, [showHistory, loadHistory]);

  const copyText = async (key: string, value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
      onNotify(true, `${label} copied to clipboard.`);
    } catch {
      onNotify(false, 'Clipboard permission unavailable in this browser context.');
    }
  };

  const downloadFile = (filename: string, content: string, mime = 'application/json') => {
    const blob = new Blob([content], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const toggleCapability = (cap: string) => {
    setCapabilities((prev) =>
      prev.includes(cap) ? prev.filter((c) => c !== cap) : [...prev, cap]
    );
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setManualErrors([]);
    const clientErrors: string[] = [];

    if (!appName.trim()) clientErrors.push('App Name is required.');
    if (!packageId.trim()) clientErrors.push('Package ID is required.');
    if (!owner.trim()) clientErrors.push('Owner is required.');
    if (capabilities.length === 0)
      clientErrors.push('Select at least one Global Communication capability.');

    const hbNum = Number(heartbeatInterval);
    if (!Number.isFinite(hbNum) || hbNum < 5 || hbNum > 3600) {
      clientErrors.push('Heartbeat Interval must be between 5 and 3600 seconds.');
    }

    const hasLat = satelliteLat.trim() !== '';
    const hasLng = satelliteLng.trim() !== '';
    if (hasLat !== hasLng) {
      clientErrors.push('Provide both Satellite Latitude and Longitude, or leave both empty.');
    }
    if (hasLat) {
      const lat = Number(satelliteLat);
      if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
        clientErrors.push('Satellite Latitude must be between -90 and 90.');
      }
    }
    if (hasLng) {
      const lng = Number(satelliteLng);
      if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
        clientErrors.push('Satellite Longitude must be between -180 and 180.');
      }
    }

    if (clientErrors.length > 0) {
      setManualErrors(clientErrors);
      return;
    }

    setManualSubmitting(true);
    try {
      const payload = {
        appId: appId.trim() || undefined,
        appName: appName.trim(),
        packageId: packageId.trim(),
        platform,
        category,
        environment,
        owner: owner.trim(),
        organization: organization.trim() || null,
        productUrl: productUrl.trim() || null,
        heartbeatIntervalSeconds: Math.round(hbNum),
        globalCommProtocol: protocol,
        globalCommCapabilities: capabilities,
        satelliteLatitude: hasLat ? Number(satelliteLat) : null,
        satelliteLongitude: hasLng ? Number(satelliteLng) : null,
      };

      const res = await fetch('/api/m2-child-tracking/registration/manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const body = await res.json();

      if (!res.ok || !body.success) {
        const errs = Array.isArray(body.errors)
          ? body.errors
          : [body.error || 'Manual registration failed.'];
        setManualErrors(errs);
        onNotify(false, errs[0]);
        return;
      }

      if (body.connector) {
        setProvisionedConnectors([body.connector]);
        setSelectedConnectorIdx(0);
        setRevealToken(false);
        setSnippetTab('JSON');
      }

      setAppId('');
      setAppName('');
      setPackageId('');
      setOwner(REQUIRED_MANIFEST_OWNER_NAME);
      setOrganization(REQUIRED_MANIFEST_ORGANIZATION_NAME);
      setProductUrl('');
      setSatelliteLat('');
      setSatelliteLng('');
      setManualErrors([]);
      await onRegistered();
      if (showHistory) await loadHistory();
      onNotify(
        true,
        `Registered "${body.app.appName}" (${body.app.appRegistrationId}) via MANUAL registration.`
      );
    } catch {
      setManualErrors(['Network error communicating with M2 Central Registration Engine.']);
      onNotify(false, 'Network error communicating with M2 Central Registration Engine.');
    } finally {
      setManualSubmitting(false);
    }
  };

  const readJsonFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.json') && file.type !== 'application/json') {
      onNotify(false, 'Please select a valid .json file.');
      return;
    }
    if (file.size > 1024 * 1024) {
      onNotify(false, 'JSON file exceeds the 1 MB maximum limit.');
      return;
    }

    setFileName(file.name);
    setUploadProgress(15);
    setValidationReport(null);
    setShowPreview(false);
    setLastBatch(null);

    const reader = new FileReader();
    reader.onprogress = (evt) => {
      if (evt.lengthComputable) {
        setUploadProgress(Math.min(95, Math.round((evt.loaded / evt.total) * 100)));
      }
    };
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setJsonText(content);
      setUploadProgress(100);
      setTimeout(() => setUploadProgress(0), 600);
      onNotify(true, `Loaded "${file.name}" (${file.size.toLocaleString()} bytes).`);
    };
    reader.onerror = () => {
      setUploadProgress(0);
      onNotify(false, 'Failed to read selected JSON file.');
    };
    reader.readAsText(file);
  };

  const handleValidateJson = async (openPreview = true) => {
    setValidating(true);
    setValidationProgress(30);
    setLastBatch(null);
    try {
      const res = await fetch('/api/m2-child-tracking/registration/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ rawJson: jsonText }),
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      setValidationProgress(80);
      const body = await res.json();
      if (body?.report) {
        setValidationReport(body.report);
        if (openPreview && body.report.syntaxValid) {
          setShowPreview(true);
        }
        if (!body.report.syntaxValid) {
          onNotify(false, body.report.syntaxError || 'JSON validation failed.');
        } else {
          onNotify(
            body.report.importReadyRecords > 0,
            `Validated ${body.report.totalRecords} record(s): ${body.report.importReadyRecords} ready, ${body.report.invalidRecords} invalid, ${body.report.duplicateRecords} duplicate.`
          );
        }
      }
    } catch {
      onNotify(false, 'Failed to validate JSON against M2 Central Registration Engine.');
    } finally {
      setValidationProgress(100);
      setTimeout(() => {
        setValidating(false);
        setValidationProgress(0);
      }, 250);
    }
  };

  const handleConfirmImport = async () => {
    if (!validationReport?.syntaxValid || validationReport.importReadyRecords === 0) {
      onNotify(false, 'No valid, non-duplicate records are ready to import.');
      return;
    }

    setImporting(true);
    try {
      const res = await fetch('/api/m2-child-tracking/registration/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({
          rawJson: jsonText,
          fileName: fileName || 'pasted-import.json',
        }),
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const body = await res.json();

      if (body?.batch) {
        setLastBatch(body.batch);
      }

      if (Array.isArray(body?.connectors) && body.connectors.length > 0) {
        setProvisionedConnectors(body.connectors);
        setSelectedConnectorIdx(0);
        setRevealToken(false);
        setSnippetTab('JSON');
      }

      if (body?.batch?.registeredRecords > 0) {
        setShowPreview(false);
        setValidationReport(null);
        await onRegistered();
        if (showHistory) await loadHistory();
        onNotify(
          true,
          `Imported ${body.batch.registeredRecords} of ${body.batch.totalRecords} record(s) via JSON IMPORT.`
        );
      } else {
        onNotify(
          false,
          body?.error || 'No records were registered. Review validation results and retry.'
        );
      }
    } catch {
      onNotify(false, 'Network error while executing bulk JSON import.');
    } finally {
      setImporting(false);
    }
  };

  const handleCancelImport = () => {
    setShowPreview(false);
    setValidationReport(null);
    setJsonText('');
    setFileName('');
    setLastBatch(null);
  };

  const handleRecoverDuplicate = async (
    pkgOrId: string,
    preview: {
      appName: string;
      category: string;
      environment: string;
      productUrl: string;
      communicationProtocol: string;
      communicationCapabilities: string[];
    }
  ) => {
    if (!pkgOrId || pkgOrId === '—') {
      onNotify(false, 'Package ID is required to recover an existing registration.');
      return;
    }
    setImporting(true);
    try {
      const res = await fetch(
        `/api/m2-child-tracking/registration/${encodeURIComponent(pkgOrId)}/recover`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
          body: JSON.stringify({
            appName: preview.appName !== '—' ? preview.appName : undefined,
            category: preview.category !== '—' ? preview.category : undefined,
            environment:
              preview.environment === 'development' ||
              preview.environment === 'staging' ||
              preview.environment === 'production'
                ? preview.environment
                : undefined,
            appUrl: preview.productUrl && preview.productUrl !== '—' ? preview.productUrl : undefined,
            globalCommProtocol:
              preview.communicationProtocol && preview.communicationProtocol !== '—'
                ? preview.communicationProtocol
                : undefined,
            globalCommCapabilities:
              preview.communicationCapabilities.length > 0
                ? preview.communicationCapabilities
                : undefined,
          }),
        }
      );
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const body = await res.json();
      if (!res.ok || !body?.success) {
        onNotify(false, body?.error || 'Could not recover existing registration.');
        return;
      }
      await onRegistered();
      if (showHistory) await loadHistory();
      onNotify(
        true,
        `Recovered "${body.app.appName}" in place preserving original ID ${body.app.appRegistrationId}.`
      );
    } catch {
      onNotify(false, 'Network error while updating existing registration.');
    } finally {
      setImporting(false);
    }
  };

  const handleRetryFailedRecords = () => {
    if (!lastBatch) return;
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      onNotify(false, 'Original JSON could not be parsed for retry.');
      return;
    }
    const items = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as any).apps)
      ? (parsed as any).apps
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as any).records)
      ? (parsed as any).records
      : [parsed];

    const failedIndices = new Set(
      lastBatch.results.filter((r) => r.status !== 'REGISTERED').map((r) => r.index)
    );
    const retryItems = items.filter((_: unknown, idx: number) => failedIndices.has(idx));
    if (retryItems.length === 0) {
      onNotify(true, 'No failed records remaining to retry.');
      return;
    }
    setJsonText(JSON.stringify(retryItems, null, 2));
    setValidationReport(null);
    setShowPreview(false);
    onNotify(true, `Loaded ${retryItems.length} failed/skipped record(s) for correction and retry.`);
  };

  const executeConnectorSecurityAction = async (
    action: 'rotate' | 'revoke',
    tokensOverride?: { sessionToken: string; csrfToken: string } | null
  ) => {
    const active = provisionedConnectors[selectedConnectorIdx];
    if (!active) return;

    const tokens = tokensOverride ?? ownerAuthTokens;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    };
    if (tokens) {
      headers['x-m2-vault-session'] = tokens.sessionToken;
      headers['x-m2-csrf-token'] = tokens.csrfToken;
    }

    setSecurityBusy(true);
    try {
      const res = await fetch(
        `/api/m2-child-tracking/registration/${encodeURIComponent(
          active.appRegistrationId
        )}/connector/${action}`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            reason:
              action === 'revoke'
                ? 'Revoked from Dual App Registration Console'
                : 'Rotated from Dual App Registration Console',
          }),
        }
      );
      const body = await res.json();

      if (res.status === 401 && body?.requiresUnlock) {
        setPendingSecurityAction(action);
        onNotify(false, 'Owner Vault unlock required to rotate or revoke connector credentials.');
        return;
      }

      if (!res.ok || !body.success) {
        onNotify(false, body.error || `Failed to ${action} connector token.`);
        return;
      }

      if (action === 'rotate' && body.connector) {
        setProvisionedConnectors((prev) =>
          prev.map((c, idx) => (idx === selectedConnectorIdx ? body.connector : c))
        );
        setRevealToken(false);
        onNotify(
          true,
          `Rotated one-time token for ${active.appRegistrationId}. Copy or download the new configuration now.`
        );
      } else {
        setProvisionedConnectors((prev) =>
          prev.map((c, idx) =>
            idx === selectedConnectorIdx
              ? { ...c, connectorStatus: 'REVOKED', oneTimeAccessToken: '' }
              : c
          )
        );
        onNotify(true, `Revoked connector and credentials for ${active.appRegistrationId}.`);
      }

      setPendingSecurityAction(null);
      setVaultPassword('');
      await onRegistered();
      if (showHistory) await loadHistory();
    } catch {
      onNotify(false, `Network error during connector ${action}.`);
    } finally {
      setSecurityBusy(false);
    }
  };

  const handleVaultUnlockAndRetry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingSecurityAction || !vaultPassword.trim()) return;
    setSecurityBusy(true);
    try {
      const unlockRes = await fetch('/api/repository/github/owner/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: vaultPassword }),
      });
      const unlockData = await unlockRes.json();
      if (!unlockRes.ok || !unlockData.success) {
        onNotify(false, unlockData.error || 'Owner Vault unlock failed.');
        setSecurityBusy(false);
        return;
      }
      const nextTokens = {
        sessionToken: unlockData.sessionToken,
        csrfToken: unlockData.csrfToken,
      };
      onOwnerAuthTokensChange?.(nextTokens);
      await executeConnectorSecurityAction(pendingSecurityAction, nextTokens);
    } catch {
      onNotify(false, 'Network error unlocking Owner Vault.');
      setSecurityBusy(false);
    }
  };

  const activeConnector = provisionedConnectors[selectedConnectorIdx] || null;
  const activeSnippetContent = activeConnector
    ? snippetTab === 'JSON'
      ? activeConnector.jsonConfig
      : snippetTab === 'JS'
      ? activeConnector.javascriptSnippet
      : activeConnector.typescriptSnippet
    : '';

  return (
    <section
      id="m2-dual-app-registration-console"
      className="rounded-xl border border-blue-400/15 bg-slate-900/90 p-3.5 sm:p-4 space-y-4"
    >
      {/* Header & Two-Option Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
            <h2 className="text-sm sm:text-base font-semibold text-slate-100">
              App Registration Console
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Register applications manually or via JSON import through one central authoritative engine.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-slate-800 bg-slate-950 p-1 shrink-0">
          <button
            type="button"
            data-testid="reg-option-manual"
            onClick={() => switchOption('MANUAL')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
              option === 'MANUAL'
                ? 'bg-cyan-600 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Manual Registration</span>
          </button>

          <button
            type="button"
            data-testid="reg-option-json"
            onClick={() => switchOption('JSON_IMPORT')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
              option === 'JSON_IMPORT'
                ? 'bg-cyan-600 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <FileJson className="w-3.5 h-3.5" />
            <span>JSON File Import</span>
          </button>
        </div>
      </div>

      {/* OPTION 1: MANUAL REGISTRATION FORM */}
      {option === 'MANUAL' && (
        <form
          data-testid="manual-registration-form"
          onSubmit={handleManualSubmit}
          className="space-y-4 text-xs"
        >
          {manualErrors.length > 0 && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 space-y-1 text-rose-200">
              <div className="flex items-center gap-1.5 font-semibold">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>Validation Errors</span>
              </div>
              <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                {manualErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-slate-300 font-medium block">
                App Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="e.g. Example Child App"
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-medium block">
                Package ID <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={packageId}
                onChange={(e) => setPackageId(e.target.value)}
                placeholder="org.example.app"
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-medium block">
                App ID <span className="text-slate-500">(auto if blank)</span>
              </label>
              <input
                type="text"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                placeholder="M2-CA-CUSTOM01"
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono uppercase text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-medium block">
                Platform <span className="text-rose-400">*</span>
              </label>
              <select
                value={platform}
                onChange={(e) =>
                  setPlatform(e.target.value as RegisteredChildAppRecord['platform'])
                }
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 focus:border-cyan-500 focus:outline-none"
              >
                {SUPPORTED_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-medium block">
                Category <span className="text-rose-400">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 focus:border-cyan-500 focus:outline-none"
              >
                {APP_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-medium block">
                Environment <span className="text-rose-400">*</span>
              </label>
              <select
                value={environment}
                onChange={(e) => setEnvironment(e.target.value as AppRegistrationEnvironment)}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 focus:border-cyan-500 focus:outline-none"
              >
                {SUPPORTED_ENVIRONMENTS.map((env) => (
                  <option key={env} value={env}>
                    {env}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-medium block">
                Owner <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="owner@example.org"
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-medium block">
                Organization <span className="text-slate-500">(optional)</span>
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Optional organization name"
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-medium block">
                Product URL <span className="text-slate-500">(optional)</span>
              </label>
              <input
                type="url"
                value={productUrl}
                onChange={(e) => setProductUrl(e.target.value)}
                placeholder="https://example.org"
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-medium block">
                Heartbeat Interval (s) <span className="text-rose-400">*</span>
              </label>
              <input
                type="number"
                required
                min={5}
                max={3600}
                value={heartbeatInterval}
                onChange={(e) => setHeartbeatInterval(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono tabular-nums text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-medium block">
                Global Communication Protocol <span className="text-rose-400">*</span>
              </label>
              <select
                value={protocol}
                onChange={(e) => setProtocol(e.target.value as GlobalCommunicationProtocol)}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus:border-cyan-500 focus:outline-none"
              >
                {SUPPORTED_COMM_PROTOCOLS.map((proto) => (
                  <option key={proto} value={proto}>
                    {proto}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-medium flex items-center gap-1.5">
                <Satellite className="w-3.5 h-3.5 text-cyan-400" />
                <span>Satellite Latitude</span>
              </label>
              <input
                type="number"
                step="any"
                min={-90}
                max={90}
                value={satelliteLat}
                onChange={(e) => setSatelliteLat(e.target.value)}
                placeholder="e.g. 37.7749"
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono tabular-nums text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-medium flex items-center gap-1.5">
                <Satellite className="w-3.5 h-3.5 text-cyan-400" />
                <span>Satellite Longitude</span>
              </label>
              <input
                type="number"
                step="any"
                min={-180}
                max={180}
                value={satelliteLng}
                onChange={(e) => setSatelliteLng(e.target.value)}
                placeholder="e.g. -122.4194"
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono tabular-nums text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Global Communication Capabilities */}
          <div className="space-y-2">
            <label className="text-slate-300 font-medium block">
              Global Communication Capabilities <span className="text-rose-400">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
              {SUPPORTED_COMM_CAPABILITIES.map((cap) => {
                const checked = capabilities.includes(cap);
                return (
                  <label
                    key={cap}
                    className={`flex items-center gap-2 rounded px-2 py-1 cursor-pointer transition-colors ${
                      checked
                        ? 'bg-cyan-950/60 text-cyan-200 border border-cyan-500/35'
                        : 'text-slate-400 border border-transparent hover:text-slate-200'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCapability(cap)}
                      className="rounded border-slate-700"
                    />
                    <span className="font-mono text-[11px] truncate">{cap}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-800/80">
            <button
              type="submit"
              disabled={manualSubmitting}
              className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 text-slate-950 font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${manualSubmitting ? 'animate-spin' : ''}`} />
              <span>{manualSubmitting ? 'Registering...' : 'Register Application'}</span>
            </button>
          </div>
        </form>
      )}

      {/* OPTION 2: JSON FILE IMPORT CONSOLE */}
      {option === 'JSON_IMPORT' && (
        <div data-testid="json-import-console" className="space-y-4 text-xs">
          {/* Dropzone & Controls */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const file = e.dataTransfer.files?.[0];
              if (file) readJsonFile(file);
            }}
            className={`rounded-xl border border-dashed p-4 text-center transition-colors ${
              dragActive
                ? 'border-cyan-400 bg-cyan-950/30'
                : 'border-slate-700 bg-slate-950/70'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) readJsonFile(file);
                e.target.value = '';
              }}
            />
            <FileUp className="w-6 h-6 text-cyan-400 mx-auto mb-1.5" />
            <div className="text-slate-200 font-medium">
              Drag & drop a single or bulk <span className="font-mono text-cyan-300">.json</span> file
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-cyan-400" />
                <span>Select JSON File</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setJsonText(buildSampleRegistrationJson('single'));
                  setFileName('sample-single.json');
                  setValidationReport(null);
                  setShowPreview(false);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-300 cursor-pointer"
              >
                Load Single Sample
              </button>
              <button
                type="button"
                onClick={() => {
                  setJsonText(buildSampleRegistrationJson('bulk'));
                  setFileName('sample-bulk.json');
                  setValidationReport(null);
                  setShowPreview(false);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-300 cursor-pointer"
              >
                Load Bulk Sample
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadFile(
                    'm2-app-registration-template.json',
                    buildSampleRegistrationJson('bulk')
                  )
                }
                className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-300 inline-flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3 h-3 text-cyan-400" />
                <span>Template</span>
              </button>
            </div>
            {fileName && (
              <div className="mt-2 font-mono text-[11px] text-cyan-300">Selected: {fileName}</div>
            )}
          </div>

          {uploadProgress > 0 && (
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Reading JSON file...</span>
                <span className="font-mono tabular-nums">{uploadProgress}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-cyan-500 transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Paste JSON Alternative */}
          <div className="space-y-1">
            <label className="text-slate-300 font-medium block">
              Or Paste JSON Content (Single Object or Array)
            </label>
            <textarea
              value={jsonText}
              onChange={(e) => {
                setJsonText(e.target.value);
                setValidationReport(null);
              }}
              rows={7}
              spellCheck={false}
              placeholder='[{"appName":"Example App","packageId":"org.example.app",...}]'
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          {validating && (
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Validating JSON schema & registry duplicates...</span>
                <span className="font-mono tabular-nums">{validationProgress}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all"
                  style={{ width: `${validationProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Primary Import Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={validating || !jsonText.trim()}
              onClick={() => void handleValidateJson(false)}
              className="px-3.5 py-2 rounded-lg border border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/50 disabled:opacity-50 text-cyan-200 font-semibold cursor-pointer"
            >
              Validate JSON
            </button>
            <button
              type="button"
              disabled={validating || !jsonText.trim()}
              onClick={() => void handleValidateJson(true)}
              className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-100 font-medium cursor-pointer"
            >
              Preview Records
            </button>
            <button
              type="button"
              disabled={
                importing ||
                !validationReport?.syntaxValid ||
                validationReport.importReadyRecords === 0
              }
              onClick={() => void handleConfirmImport()}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{importing ? 'Importing...' : 'Confirm Import'}</span>
            </button>
            <button
              type="button"
              onClick={handleCancelImport}
              className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-300 cursor-pointer"
            >
              Cancel Import
            </button>
          </div>

          {/* Syntax Error Banner */}
          {validationReport && !validationReport.syntaxValid && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 text-rose-200 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">Invalid JSON Syntax</div>
                <div className="text-[11px] mt-0.5">{validationReport.syntaxError}</div>
              </div>
            </div>
          )}

          {/* Validation Summary & Preview Table */}
          {validationReport && validationReport.syntaxValid && (
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <div className="rounded-lg bg-slate-900 px-2.5 py-2">
                  <div className="text-[10px] text-slate-400">Total Records</div>
                  <div className="text-base font-mono font-semibold tabular-nums text-slate-100">
                    {validationReport.totalRecords}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-900 px-2.5 py-2">
                  <div className="text-[10px] text-slate-400">Valid Records</div>
                  <div className="text-base font-mono font-semibold tabular-nums text-emerald-300">
                    {validationReport.validRecords}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-900 px-2.5 py-2">
                  <div className="text-[10px] text-slate-400">Invalid Records</div>
                  <div className="text-base font-mono font-semibold tabular-nums text-rose-300">
                    {validationReport.invalidRecords}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-900 px-2.5 py-2">
                  <div className="text-[10px] text-slate-400">Duplicate Records</div>
                  <div className="text-base font-mono font-semibold tabular-nums text-amber-300">
                    {validationReport.duplicateRecords}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-900 px-2.5 py-2 col-span-2 sm:col-span-1">
                  <div className="text-[10px] text-slate-400">Import-Ready</div>
                  <div className="text-base font-mono font-semibold tabular-nums text-cyan-300">
                    {validationReport.importReadyRecords}
                  </div>
                </div>
              </div>

              {Array.isArray(validationReport.pipelineSteps) &&
                validationReport.pipelineSteps.length > 0 && (
                  <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-2.5">
                    <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      14-Step Validation Pipeline
                    </div>
                    <div className="grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-3 text-[10px]">
                      {validationReport.pipelineSteps.map((s) => (
                        <div
                          key={s.step}
                          className="flex items-center gap-1.5 rounded bg-slate-950/70 px-2 py-1"
                        >
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              s.status === 'PASS'
                                ? 'bg-emerald-400'
                                : s.status === 'FAIL'
                                ? 'bg-rose-400'
                                : 'bg-amber-400'
                            }`}
                          />
                          <span className="font-mono text-slate-400">{s.step}.</span>
                          <span className="truncate text-slate-200">{s.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {(showPreview || validationReport.records.length > 0) && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-1.5 pr-3">Status</th>
                        <th className="py-1.5 pr-3">App Name</th>
                        <th className="py-1.5 pr-3">Package ID</th>
                        <th className="py-1.5 pr-3">Platform</th>
                        <th className="py-1.5 pr-3">Category</th>
                        <th className="py-1.5 pr-3">Env</th>
                        <th className="py-1.5 pr-3">Owner</th>
                        <th className="py-1.5 pr-3">HB (s)</th>
                        <th className="py-1.5 pr-3">Comm Protocol</th>
                        <th className="py-1.5 pr-3">Capabilities</th>
                        <th className="py-1.5">Satellite Coords</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {validationReport.records.map((rec) => (
                        <React.Fragment key={rec.index}>
                          <tr className="text-slate-200 align-top">
                            <td className="py-2 pr-3 whitespace-nowrap font-mono font-semibold">
                              {rec.valid ? (
                                <span className="text-emerald-300">READY</span>
                              ) : rec.isDuplicate ? (
                                <span className="text-amber-300">DUPLICATE</span>
                              ) : (
                                <span className="text-rose-300">INVALID</span>
                              )}
                            </td>
                            <td className="py-2 pr-3 font-medium whitespace-nowrap">
                              {rec.preview.appName}
                            </td>
                            <td className="py-2 pr-3 font-mono text-cyan-300 whitespace-nowrap">
                              {rec.preview.packageId}
                            </td>
                            <td className="py-2 pr-3 whitespace-nowrap">{rec.preview.platform}</td>
                            <td className="py-2 pr-3 whitespace-nowrap">{rec.preview.category}</td>
                            <td className="py-2 pr-3 font-mono whitespace-nowrap">
                              {rec.preview.environment}
                            </td>
                            <td className="py-2 pr-3 whitespace-nowrap">{rec.preview.owner}</td>
                            <td className="py-2 pr-3 font-mono tabular-nums whitespace-nowrap">
                              {rec.preview.heartbeatIntervalSeconds ?? '—'}
                            </td>
                            <td className="py-2 pr-3 font-mono whitespace-nowrap">
                              {rec.preview.communicationProtocol}
                            </td>
                            <td className="py-2 pr-3 font-mono text-slate-300">
                              {rec.preview.communicationCapabilities.join(', ') || '—'}
                            </td>
                            <td className="py-2 font-mono tabular-nums whitespace-nowrap">
                              {rec.preview.satelliteCoordinates}
                            </td>
                          </tr>
                          {(rec.errors.length > 0 || rec.warnings.length > 0) && (
                            <tr className="bg-slate-900/60">
                              <td colSpan={11} className="py-1.5 px-2.5 text-[11px] space-y-0.5">
                                {rec.errors.map((err, i) => (
                                  <div key={`e-${i}`} className="text-rose-300">
                                    • {err}
                                  </div>
                                ))}
                                {rec.warnings.map((w, i) => (
                                  <div key={`w-${i}`} className="text-amber-300">
                                    • Warning: {w}
                                  </div>
                                ))}
                                {rec.isDuplicate && rec.preview.packageId && rec.preview.packageId !== '—' && (
                                  <div className="pt-1">
                                    <button
                                      type="button"
                                      disabled={importing}
                                      onClick={() =>
                                        void handleRecoverDuplicate(
                                          rec.preview.packageId,
                                          rec.preview
                                        )
                                      }
                                      className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-950/50 px-2 py-0.5 text-[10px] font-semibold text-amber-200 hover:bg-amber-900/60 disabled:opacity-50 cursor-pointer"
                                    >
                                      <RotateCw className="h-3 w-3" />
                                      <span>Recover / Update Existing (No Duplicate)</span>
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Post-Import Summary with Safe Retry */}
          {lastBatch && (
            <div className="rounded-lg border border-slate-700 bg-slate-950 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-[11px] text-slate-200 space-y-0.5">
                <div className="font-semibold">
                  Import Batch <span className="font-mono text-cyan-300">{lastBatch.batchId}</span>
                </div>
                <div className="text-slate-400 font-mono tabular-nums">
                  Registered: {lastBatch.registeredRecords} · Duplicate: {lastBatch.duplicateRecords} · Invalid:{' '}
                  {lastBatch.invalidRecords} · Failed: {lastBatch.failedRecords}
                </div>
              </div>
              {lastBatch.registeredRecords < lastBatch.totalRecords && (
                <button
                  type="button"
                  onClick={handleRetryFailedRecords}
                  className="px-3 py-1.5 rounded-lg border border-amber-500/40 bg-amber-950/40 hover:bg-amber-900/50 text-amber-200 text-[11px] font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Retry Failed Records</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* PROVISIONED API CONNECTOR OUTPUT (Shown immediately after Manual or JSON Import) */}
      {activeConnector && (
        <div
          data-testid="api-connector-output-panel"
          className="rounded-xl border border-emerald-500/35 bg-slate-950/90 p-3.5 space-y-3 text-xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <KeyRound className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <div className="font-semibold text-slate-100 truncate">
                  API Connector Provisioned — {activeConnector.appRegistrationId}
                </div>
                <div className="text-[11px] text-amber-300">
                  One-time access token is displayed only during initial provisioning or rotation.
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={securityBusy}
                onClick={() => void executeConnectorSecurityAction('rotate')}
                className="px-2.5 py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/50 text-cyan-200 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCw className="w-3 h-3" />
                <span>Rotate Token</span>
              </button>
              <button
                type="button"
                disabled={securityBusy || activeConnector.connectorStatus === 'REVOKED'}
                onClick={() => void executeConnectorSecurityAction('revoke')}
                className="px-2.5 py-1.5 rounded-lg border border-rose-500/40 bg-rose-950/40 hover:bg-rose-900/50 disabled:opacity-45 text-rose-200 text-[11px] font-medium cursor-pointer"
              >
                Revoke Token
              </button>
              <button
                type="button"
                onClick={() => {
                  setProvisionedConnectors([]);
                  setRevealToken(false);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 cursor-pointer"
                aria-label="Close Connector Output"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {provisionedConnectors.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {provisionedConnectors.map((c, idx) => (
                <button
                  key={c.appRegistrationId}
                  type="button"
                  onClick={() => {
                    setSelectedConnectorIdx(idx);
                    setRevealToken(false);
                  }}
                  className={`px-2.5 py-1 rounded-md font-mono text-[11px] whitespace-nowrap cursor-pointer border ${
                    idx === selectedConnectorIdx
                      ? 'border-emerald-500/50 bg-emerald-950/50 text-emerald-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {c.appRegistrationId}
                </button>
              ))}
            </div>
          )}

          {pendingSecurityAction && (
            <form
              onSubmit={handleVaultUnlockAndRetry}
              className="rounded-lg border border-amber-500/40 bg-amber-950/30 p-3 flex flex-wrap items-center gap-2"
            >
              <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <input
                type="password"
                required
                value={vaultPassword}
                onChange={(e) => setVaultPassword(e.target.value)}
                placeholder="Enter M2 Owner Vault password to confirm"
                className="flex-1 min-w-[200px] rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
              />
              <button
                type="submit"
                disabled={securityBusy}
                className="px-3 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                Unlock & {pendingSecurityAction === 'rotate' ? 'Rotate' : 'Revoke'}
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[11px]">
            <div className="rounded-lg bg-slate-900 p-2.5 space-y-0.5">
              <div className="text-slate-400 text-[10px]">App ID / Status</div>
              <div className="font-mono text-cyan-300 break-all">
                {activeConnector.appRegistrationId}
              </div>
              <div className="font-mono text-emerald-300">{activeConnector.connectorStatus}</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5 space-y-0.5">
              <div className="text-slate-400 text-[10px]">API Base Endpoint</div>
              <div className="font-mono text-slate-100 break-all">
                {activeConnector.apiBaseEndpoint}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5 space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-[10px]">
                <span>One-Time Access Token</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRevealToken((v) => !v)}
                    className="text-slate-300 hover:text-white cursor-pointer"
                    aria-label="Toggle token visibility"
                  >
                    {revealToken ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  </button>
                  {activeConnector.oneTimeAccessToken && (
                    <button
                      type="button"
                      onClick={() =>
                        void copyText(
                          'token',
                          activeConnector.oneTimeAccessToken,
                          'One-time access token'
                        )
                      }
                      className="text-cyan-300 hover:text-cyan-200 cursor-pointer"
                      aria-label="Copy token"
                    >
                      {copiedKey === 'token' ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  )}
                </div>
              </div>
              <div className="font-mono text-emerald-300 break-all">
                {activeConnector.connectorStatus === 'REVOKED'
                  ? 'REVOKED'
                  : revealToken
                  ? activeConnector.oneTimeAccessToken
                  : activeConnector.tokenMask}
              </div>
            </div>
          </div>

          {/* Snippet Tabs & Export */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 p-0.5">
                {(
                  [
                    { id: 'JSON', label: 'JSON Config' },
                    { id: 'JS', label: 'JavaScript' },
                    { id: 'TS', label: 'TypeScript' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSnippetTab(t.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${
                      snippetTab === t.id
                        ? 'bg-cyan-600 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    void copyText(
                      `snippet-${snippetTab}`,
                      activeSnippetContent,
                      `${snippetTab} integration snippet`
                    )
                  }
                  className="px-2.5 py-1 rounded border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === `snippet-${snippetTab}` ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Code2 className="w-3 h-3 text-cyan-400" />
                  )}
                  <span>{copiedKey === `snippet-${snippetTab}` ? 'Copied' : 'Copy Snippet'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadFile(
                      `${activeConnector.appRegistrationId.toLowerCase()}-connector.json`,
                      activeConnector.jsonConfig
                    )
                  }
                  className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>Download Config</span>
                </button>
              </div>
            </div>

            <pre className="rounded-lg border border-slate-800 bg-slate-900/90 p-3 text-[11px] font-mono text-slate-200 overflow-x-auto max-h-64 overflow-y-auto">
              <code>{activeSnippetContent}</code>
            </pre>
          </div>
        </div>
      )}

      {/* COLLAPSIBLE REGISTRATION AUDIT HISTORY */}
      <div className="border-t border-slate-800/80 pt-2">
        <button
          type="button"
          onClick={() => setShowHistory((v) => !v)}
          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-300 hover:text-white cursor-pointer"
        >
          {showHistory ? (
            <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
          )}
          <History className="w-3.5 h-3.5 text-cyan-400" />
          <span>Registration History & Import Audit Trail</span>
        </button>

        {showHistory && (
          <div className="mt-2.5 rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2 text-[11px]">
            {loadingHistory ? (
              <div className="text-slate-400">Loading registration history...</div>
            ) : historyRecords.length === 0 ? (
              <div className="text-slate-500">
                No dual registration events recorded yet.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {historyRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded bg-slate-900/70 px-2.5 py-1.5"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-mono text-cyan-300 mr-1.5">
                        {rec.appRegistrationId || 'SKIPPED'}
                      </span>
                      <span className="text-slate-200 font-medium mr-1.5">{rec.appName}</span>
                      <span className="text-slate-400">{rec.message}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 font-mono text-[10px]">
                      <span className="text-slate-300">{rec.registrationSource}</span>
                      <span
                        className={
                          rec.status === 'REGISTERED' || rec.status === 'PAIRED'
                            ? 'text-emerald-300'
                            : rec.status === 'DUPLICATE_SKIPPED'
                            ? 'text-amber-300'
                            : 'text-rose-300'
                        }
                      >
                        {rec.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {batchRecords.length > 0 && (
              <div className="border-t border-slate-800 pt-2 text-[10px] font-mono text-slate-400">
                Recent Batches: {batchRecords.length} · Last: {batchRecords[0].batchId} (
                {batchRecords[0].registeredRecords}/{batchRecords[0].totalRecords} registered)
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
