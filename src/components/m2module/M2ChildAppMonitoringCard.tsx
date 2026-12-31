// src/components/m2module/M2ChildAppMonitoringCard.tsx
// M2-CMD-FATHER-DASHBOARD-UI-RESTORATION-010
// Compact, Normalized Child App Monitoring Card with Independent Expandable Details Panel.
// Default card displays ONLY:
// - Child App name & M2 ID
// - Online / Offline / Disconnected / Revoked status
// - Small satellite location preview
// - Last heartbeat & Last online date
// - API address (zero secrets/tokens exposed)
// - Disconnect | Reconnect | Delete Connection | Details toggle
// Secondary detailed sections stay collapsed by default until explicitly opened.

import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Edit3,
  HeartPulse,
  Link2Off,
  MapPin,
  RefreshCw,
  Server,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  ChildAppMonitorConnectionState,
  ChildAppMonitoringCardData,
} from '../../types/m2UniversalChildTrackingTypes';
import { M2ChildAppSatelliteMap } from './M2ChildAppSatelliteMap';

export type CardSecondarySectionKey =
  | 'identity'
  | 'api'
  | 'heartbeat'
  | 'location';

interface M2ChildAppMonitoringCardProps {
  card: ChildAppMonitoringCardData;
  isExpanded: boolean;
  onToggleExpand: (appRegistrationId: string) => void;
  busyAction?: 'disconnect' | 'reconnect' | 'delete' | null;
  onCopyApiAddress: (card: ChildAppMonitoringCardData) => Promise<void> | void;
  onDownloadApiText: (card: ChildAppMonitoringCardData) => void;
  onDisconnect: (card: ChildAppMonitoringCardData) => void;
  onReconnect: (card: ChildAppMonitoringCardData) => void;
  onRequestDelete: (card: ChildAppMonitoringCardData) => void;
  onEditApp: (card: ChildAppMonitoringCardData) => void;
  onAuthorizeTracking: (
    appId: string,
    payload: {
      guardianName: string;
      guardianEmail: string;
      guardianConsentGranted: boolean;
      locationPermissionGranted: boolean;
    }
  ) => Promise<boolean>;
  onStopTracking: (appId: string) => Promise<void>;
}

function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function formatDateOnly(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

function getMonitorStatusClass(state: ChildAppMonitorConnectionState): string {
  switch (state) {
    case 'ONLINE':
      return 'text-emerald-300 border-emerald-500/35 bg-emerald-950/40';
    case 'OFFLINE':
      return 'text-amber-300 border-amber-500/35 bg-amber-950/40';
    case 'CONNECTING':
      return 'text-cyan-300 border-cyan-500/35 bg-cyan-950/40';
    case 'DISCONNECTED':
      return 'text-slate-300 border-slate-700 bg-slate-800/70';
    case 'REVOKED':
    case 'CONNECTION FAILED':
      return 'text-rose-300 border-rose-500/35 bg-rose-950/50';
    case 'AUTHORIZATION REQUIRED':
      return 'text-amber-300 border-amber-500/35 bg-amber-950/40';
    default:
      return 'text-slate-300 border-slate-700 bg-slate-800/70';
  }
}

export const M2ChildAppMonitoringCard: React.FC<M2ChildAppMonitoringCardProps> = ({
  card,
  isExpanded,
  onToggleExpand,
  busyAction = null,
  onCopyApiAddress,
  onDownloadApiText,
  onDisconnect,
  onReconnect,
  onRequestDelete,
  onEditApp,
  onAuthorizeTracking,
  onStopTracking,
}) => {
  const [copiedAddr, setCopiedAddr] = useState(false);

  // All secondary sub-sections inside the expandable panel start collapsed by default
  const [openSections, setOpenSections] = useState<Partial<Record<CardSecondarySectionKey, boolean>>>(
    {}
  );

  // Per-card guardian authorization form state (only used when user opens Location Metadata)
  const [guardianName, setGuardianName] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [osLocationPerm, setOsLocationPerm] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const { identity, location, apiInfo, heartbeat } = card;
  const isRevoked =
    heartbeat.monitorState === 'REVOKED' || identity.status === 'REVOKED';
  const isDisconnected = heartbeat.monitorState === 'DISCONNECTED';

  const handleCopy = async () => {
    await onCopyApiAddress(card);
    setCopiedAddr(true);
    setTimeout(() => setCopiedAddr(false), 1800);
  };

  const toggleSubSection = (section: CardSecondarySectionKey) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleAuthorizeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    try {
      const ok = await onAuthorizeTracking(identity.appRegistrationId, {
        guardianName: guardianName.trim(),
        guardianEmail: guardianEmail.trim(),
        guardianConsentGranted: guardianConsent,
        locationPermissionGranted: osLocationPerm,
      });
      if (ok) {
        setGuardianName('');
        setGuardianEmail('');
      }
    } finally {
      setAuthSubmitting(false);
    }
  };

  return (
    <article
      data-testid={`child-app-card-${identity.appRegistrationId}`}
      className="w-full min-w-0 rounded-xl border border-cyan-500/45 hover:border-cyan-400/80 bg-slate-900/90 flex flex-col overflow-hidden transition-colors"
    >
      {/* COMPACT CARD HEADER: Child App Name, M2 ID & Online / Offline Status */}
      <div className="px-3.5 py-2.5 border-b border-slate-700/90 flex items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0">
            <h3 className="text-sm font-semibold text-slate-100 truncate">
              {identity.appName}
            </h3>
            <span className="text-[11px] font-mono text-slate-400 shrink-0 tabular-nums">
              v{identity.appVersion}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-mono text-slate-400 mt-0.5">
            <span className="text-cyan-300 truncate select-all">{identity.appRegistrationId}</span>
            <span aria-hidden="true">·</span>
            <span>{identity.platform}</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                identity.registrationSource === 'JSON_IMPORT'
                  ? 'text-indigo-300 font-semibold'
                  : 'text-slate-300'
              }
            >
              {identity.registrationSource === 'JSON_IMPORT' ? 'JSON IMPORT' : 'MANUAL'}
            </span>
          </div>
        </div>

        <span
          className={`px-2 py-0.5 rounded border text-[10px] font-mono font-semibold whitespace-nowrap shrink-0 ${getMonitorStatusClass(
            heartbeat.monitorState
          )}`}
        >
          {heartbeat.monitorState}
        </span>
      </div>

      {/* COMPACT ESSENTIAL BODY */}
      <div className="p-3.5 space-y-2.5 flex-1 min-w-0">
        {/* Small Satellite Location Preview */}
        <M2ChildAppSatelliteMap location={location} appName={identity.appName} compact />

        {/* Last Heartbeat & Last Online Date */}
        <div className="grid grid-cols-2 gap-3 text-[11px] pt-0.5">
          <div className="min-w-0">
            <span className="text-slate-500 block text-[10px]">Last Heartbeat</span>
            <span className="font-mono tabular-nums text-slate-200 truncate block">
              {formatDateTime(heartbeat.lastHeartbeatAt)}
            </span>
          </div>
          <div className="min-w-0">
            <span className="text-slate-500 block text-[10px]">Last Online</span>
            <span className="font-mono tabular-nums text-slate-200 truncate block">
              {formatDateTime(heartbeat.lastOnlineAt)}
            </span>
          </div>
          <div className="min-w-0">
            <span className="text-slate-500 block text-[10px]">API Connector</span>
            <span
              className={`font-mono text-[10px] truncate block ${
                card.apiConnector?.status === 'REVOKED'
                  ? 'text-rose-300'
                  : card.apiConnector?.status === 'PAIRED' || card.apiConnector?.status === 'ACTIVE'
                  ? 'text-emerald-300'
                  : card.apiConnector
                  ? 'text-cyan-300'
                  : 'text-slate-400'
              }`}
            >
              {card.apiConnector ? card.apiConnector.status.replace(/_/g, ' ') : 'LEGACY'}
            </span>
          </div>
          <div className="min-w-0">
            <span className="text-slate-500 block text-[10px]">Satellite</span>
            <span
              className={`font-mono text-[10px] truncate block ${
                card.satellite?.status === 'CONFIGURED' ? 'text-sky-300' : 'text-slate-500'
              }`}
              title={
                card.satellite?.status === 'CONFIGURED'
                  ? card.satellite.coordinateLabel
                  : 'No satellite coordinates registered'
              }
            >
              {card.satellite?.status === 'CONFIGURED'
                ? card.satellite.coordinateLabel
                : 'NOT CONFIGURED'}
            </span>
          </div>
        </div>

        {/* API Address Row (Single-Line Truncated, Zero Secrets) */}
        <div className="flex items-center gap-1.5 min-w-0 pt-1 border-t border-slate-800/70">
          <span className="text-[10px] text-slate-500 shrink-0">API</span>
          <span
            className="font-mono text-[11px] text-cyan-300 truncate flex-1 min-w-0 select-all"
            title={apiInfo.registeredEndpoint}
          >
            {apiInfo.registeredEndpoint}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="px-2 py-1 rounded border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-medium inline-flex items-center gap-1 shrink-0 whitespace-nowrap cursor-pointer"
            title="Copy API Address"
          >
            {copiedAddr ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <Copy className="w-3 h-3 text-cyan-400" />
            )}
            <span>{copiedAddr ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={() => onDownloadApiText(card)}
            className="p-1 rounded border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300 shrink-0 cursor-pointer"
            title="Download API Address (.txt)"
            aria-label={`Download API address for ${identity.appName}`}
          >
            <Download className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* NORMALIZED CARD ACTIONS: Disconnect | Reconnect | Delete Connection | Details */}
      <div className="px-3.5 py-2.5 border-t border-slate-800/80 bg-slate-950/60 flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={isDisconnected || isRevoked || busyAction !== null}
            onClick={() => onDisconnect(card)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-200 text-[11px] font-medium inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            <Link2Off className="w-3 h-3 text-amber-400 shrink-0" />
            <span>{busyAction === 'disconnect' ? 'Disconnecting...' : 'Disconnect'}</span>
          </button>

          <button
            type="button"
            disabled={isRevoked || busyAction !== null}
            onClick={() => onReconnect(card)}
            className="px-2.5 py-1.5 rounded-lg border border-cyan-500/35 bg-cyan-950/40 hover:bg-cyan-900/50 disabled:opacity-40 disabled:cursor-not-allowed text-cyan-200 text-[11px] font-medium inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            <RefreshCw
              className={`w-3 h-3 text-cyan-400 shrink-0 ${
                busyAction === 'reconnect' ? 'animate-spin' : ''
              }`}
            />
            <span>{busyAction === 'reconnect' ? 'Reconnecting...' : 'Reconnect'}</span>
          </button>

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => onRequestDelete(card)}
            className="px-2.5 py-1.5 rounded-lg border border-rose-500/35 bg-rose-950/40 hover:bg-rose-900/60 disabled:opacity-40 disabled:cursor-not-allowed text-rose-200 text-[11px] font-medium inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            <Trash2 className="w-3 h-3 text-rose-400 shrink-0" />
            <span>Delete Connection</span>
          </button>
        </div>

        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => onToggleExpand(identity.appRegistrationId)}
          className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors ${
            isExpanded
              ? 'border-cyan-500/50 bg-cyan-950/60 text-cyan-200'
              : 'border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200'
          }`}
        >
          {isExpanded ? (
            <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
          )}
          <span>{isExpanded ? 'Hide Details' : 'Details'}</span>
        </button>
      </div>

      {/* INDEPENDENT EXPANDABLE DETAILS PANEL (Starts collapsed; secondary sub-sections start collapsed) */}
      {isExpanded && (
        <div
          data-testid={`child-app-details-${identity.appRegistrationId}`}
          className="border-t border-slate-800 bg-slate-950/80 divide-y divide-slate-800/80 text-[11px]"
        >
          {/* Secondary Accordion 1: Child App Detailed Information */}
          <div>
            <button
              type="button"
              aria-expanded={Boolean(openSections.identity)}
              onClick={() => toggleSubSection('identity')}
              className="w-full px-3.5 py-2 flex items-center justify-between text-left hover:bg-slate-900/70 transition-colors cursor-pointer"
            >
              <span className="font-medium text-slate-200 inline-flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5 text-cyan-400" />
                <span>Child App Detailed Information</span>
              </span>
              {openSections.identity ? (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>

            {openSections.identity && (
              <div className="px-3.5 pb-3 pt-1 space-y-2 text-slate-300">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Package Identity</span>
                    <span className="font-mono text-slate-200 break-all">
                      {identity.packageIdentity}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Registration Date</span>
                    <span className="font-mono tabular-nums text-slate-200">
                      {formatDateOnly(identity.registeredAt)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Environment</span>
                    <span
                      className={`font-mono ${
                        identity.environmentKind === 'PRODUCTION'
                          ? 'text-emerald-300'
                          : 'text-amber-300'
                      }`}
                    >
                      {identity.environmentLabel}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">App Status / Auth</span>
                    <span className="font-mono text-slate-200">
                      {identity.status} · {identity.authStatus}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Registration Source</span>
                    <span className="font-mono text-cyan-200">
                      {identity.registrationSource === 'JSON_IMPORT' ? 'JSON IMPORT' : 'MANUAL'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Category / Owner</span>
                    <span className="font-mono text-slate-200 break-words">
                      {identity.category || '—'} · {identity.owner || '—'}
                    </span>
                  </div>
                  {(identity.organization || identity.manifestSchemaVersion) && (
                    <div>
                      <span className="text-[10px] text-slate-500 block">Org / Schema</span>
                      <span className="font-mono text-slate-300 break-words">
                        {identity.organization || '—'}
                        {identity.manifestSchemaVersion ? ` · v${identity.manifestSchemaVersion}` : ''}
                      </span>
                    </div>
                  )}
                </div>
                {identity.appUrl && (
                  <div className="truncate">
                    <span className="text-[10px] text-slate-500 mr-1.5">App URL:</span>
                    <span className="font-mono text-cyan-300">{identity.appUrl}</span>
                  </div>
                )}
                {identity.description && (
                  <p className="text-slate-400 text-[11px]">{identity.description}</p>
                )}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => onEditApp(card)}
                    className="px-2.5 py-1 rounded border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3 text-cyan-400" />
                    <span>Edit Child App Info</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Secondary Accordion 2: API Configuration Details (Zero Private Secrets) */}
          <div>
            <button
              type="button"
              aria-expanded={Boolean(openSections.api)}
              onClick={() => toggleSubSection('api')}
              className="w-full px-3.5 py-2 flex items-center justify-between text-left hover:bg-slate-900/70 transition-colors cursor-pointer"
            >
              <span className="font-medium text-slate-200 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>API Configuration Details</span>
              </span>
              {openSections.api ? (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>

            {openSections.api && (
              <div className="px-3.5 pb-3 pt-1 grid grid-cols-2 gap-2 text-slate-300">
                <div className="col-span-2">
                  <span className="text-[10px] text-slate-500 block">Registered Endpoint</span>
                  <span className="font-mono text-cyan-300 break-all">
                    {apiInfo.registeredEndpoint}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Father Identity</span>
                  <span className="font-mono text-slate-200 break-all">
                    {apiInfo.fatherRegistrationIdentity}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">API Identifier</span>
                  <span className="font-mono text-slate-200 break-all">
                    {apiInfo.apiIdentifier}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Contract Version</span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {apiInfo.apiContractVersion}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">API Connection</span>
                  <span className="font-mono text-slate-200">{apiInfo.connectionStatus}</span>
                </div>
                {card.apiConnector && (
                  <>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Connector Status</span>
                      <span className="font-mono text-cyan-200">
                        {card.apiConnector.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Token Fingerprint</span>
                      <span className="font-mono text-slate-300">
                        {card.apiConnector.tokenMask}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Pairing / Rotations</span>
                      <span className="font-mono tabular-nums text-slate-200">
                        {card.apiConnector.oneTimeTokenConsumed ? 'Consumed' : 'Unclaimed'} ·{' '}
                        {card.apiConnector.rotationCount} rot
                      </span>
                    </div>
                  </>
                )}
                {card.globalComm && (
                  <>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Global Comm Protocol</span>
                      <span className="font-mono text-emerald-300">
                        {card.globalComm.protocol}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Comm Status / Channel</span>
                      <span className="font-mono text-slate-200 break-all">
                        {card.globalComm.status} · {card.globalComm.channelId}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[10px] text-slate-500 block">Comm Capabilities</span>
                      <span className="font-mono text-slate-300 break-words">
                        {card.globalComm.capabilities.length > 0
                          ? card.globalComm.capabilities.join(', ')
                          : 'None'}
                      </span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Secondary Accordion 3: Heartbeat History & Connection Diagnostics */}
          <div>
            <button
              type="button"
              aria-expanded={Boolean(openSections.heartbeat)}
              onClick={() => toggleSubSection('heartbeat')}
              className="w-full px-3.5 py-2 flex items-center justify-between text-left hover:bg-slate-900/70 transition-colors cursor-pointer"
            >
              <span className="font-medium text-slate-200 inline-flex items-center gap-1.5">
                <HeartPulse className="w-3.5 h-3.5 text-cyan-400" />
                <span>Heartbeat History & Connection Diagnostics</span>
              </span>
              {openSections.heartbeat ? (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>

            {openSections.heartbeat && (
              <div className="px-3.5 pb-3 pt-1 grid grid-cols-2 gap-2 text-slate-300">
                <div>
                  <span className="text-[10px] text-slate-500 block">Heartbeat Health</span>
                  <span className="font-mono text-slate-200">{heartbeat.heartbeatHealth}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Measured Latency</span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {heartbeat.measuredLatencyMs !== null ? `${heartbeat.measuredLatencyMs}ms` : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Last Handshake</span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {formatDateTime(heartbeat.lastHandshakeAt)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Last Sync</span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {formatDateTime(heartbeat.lastSyncAt)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Interval / Threshold</span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {Math.round(heartbeat.heartbeatIntervalMs / 1000)}s /{' '}
                    {Math.round(heartbeat.offlineThresholdMs / 1000)}s
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Missed / Devices</span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {heartbeat.consecutiveMissedHeartbeats} missed · {card.devicesCount} dev
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Secondary Accordion 4: Location Metadata & Guardian Consent */}
          <div>
            <button
              type="button"
              aria-expanded={Boolean(openSections.location)}
              onClick={() => toggleSubSection('location')}
              className="w-full px-3.5 py-2 flex items-center justify-between text-left hover:bg-slate-900/70 transition-colors cursor-pointer"
            >
              <span className="font-medium text-slate-200 inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                <span>Location Metadata & Guardian Consent</span>
              </span>
              {openSections.location ? (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>

            {openSections.location && (
              <div className="px-3.5 pb-3.5 pt-1.5 space-y-3">
                <M2ChildAppSatelliteMap
                  location={location}
                  appName={identity.appName}
                  compact={false}
                />

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Location Captured</span>
                    <span className="font-mono tabular-nums text-slate-200">
                      {formatDateTime(location.capturedAt)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Accuracy / Region</span>
                    <span className="font-mono tabular-nums text-slate-200">
                      {location.latitude !== null && location.accuracyMeters !== null
                        ? `±${location.accuracyMeters.toFixed(1)}m · ${location.city || 'GPS'}`
                        : 'Unavailable'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">OS Permission</span>
                    <span className="font-mono text-slate-200">
                      {String(location.osLocationPermission).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Location Sharing</span>
                    <span className="font-mono text-slate-200">
                      {location.locationSharingEnabled ? 'AUTHORIZED & ACTIVE' : 'INACTIVE'}
                    </span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-slate-800/70">
                    <span className="text-[10px] text-slate-500 block">
                      Registered Satellite Anchor (separate from live guardian-consented GPS)
                    </span>
                    <span className="font-mono text-sky-300">
                      {card.satellite?.status === 'CONFIGURED'
                        ? `${card.satellite.coordinateLabel} (CONFIGURED)`
                        : 'NOT CONFIGURED'}
                    </span>
                  </div>
                </div>

                {/* 6-Gate Security Eligibility Checklist */}
                <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                    Tracking Authorization Gates
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono">
                    {Object.entries(card.eligChecks).map(([k, ok]) => (
                      <div key={k} className="flex items-center gap-1 min-w-0">
                        <span className={ok ? 'text-emerald-400' : 'text-slate-500'}>
                          {ok ? 'PASS' : 'WAIT'}
                        </span>
                        <span className="text-slate-300 truncate">{k}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Explicit Guardian Consent & OS Permission Form */}
                <form
                  onSubmit={handleAuthorizeSubmit}
                  className="pt-2 border-t border-slate-800/80 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-200 inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-cyan-400" />
                      <span>Guardian Consent & Permission</span>
                    </span>
                    {location.trackingActive && (
                      <button
                        type="button"
                        onClick={() => onStopTracking(identity.appRegistrationId)}
                        className="px-2 py-0.5 rounded border border-amber-500/40 bg-amber-950/40 text-amber-200 text-[10px] cursor-pointer"
                      >
                        Pause Tracking
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={guardianName}
                      onChange={(e) => setGuardianName(e.target.value)}
                      placeholder="Guardian Name"
                      required
                      className="rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-slate-100 text-[11px]"
                    />
                    <input
                      type="email"
                      value={guardianEmail}
                      onChange={(e) => setGuardianEmail(e.target.value)}
                      placeholder="Guardian Email"
                      required
                      className="rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-slate-100 text-[11px]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-[11px]">
                    <label className="inline-flex items-center gap-1.5 text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={guardianConsent}
                        onChange={(e) => setGuardianConsent(e.target.checked)}
                        className="rounded border-slate-700"
                      />
                      <span>Guardian Consent</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={osLocationPerm}
                        onChange={(e) => setOsLocationPerm(e.target.checked)}
                        className="rounded border-slate-700"
                      />
                      <span>OS Location Permission</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-[11px] cursor-pointer"
                  >
                    {authSubmitting ? 'Authorizing...' : 'Authorize Location Tracking'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </article>
  );
};
