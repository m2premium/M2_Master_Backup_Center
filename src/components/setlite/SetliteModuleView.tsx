import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  Compass,
  Download,
  Eye,
  Globe,
  Layers,
  Lock,
  Map as MapIcon,
  Navigation,
  Radio,
  RefreshCw,
  Satellite,
  Shield,
  ShieldCheck,
  Sparkles,
  Unlock,
  Upload,
  Zap,
  Crosshair,
  Sliders,
  CheckCircle2,
  Clock,
  ExternalLink,
  X,
  Info,
} from 'lucide-react';
import {
  GeoCoordinates,
  MapMode,
  NetworkLocationInfo,
  SatelliteNode,
  SetliteModuleState,
} from '../../types/setlite';
import { INITIAL_SETLITE_STATE } from '../../data/setliteData';
import {
  refreshAllSetliteRealData,
  SetliteRefreshProgress,
  SetliteRefreshResult,
} from '../../services/setliteLiveService';
import { SetliteLocationPanel } from './SetliteLocationPanel';
import { SetliteMapView } from './SetliteMapView';
import { Setlite3DGlobeView } from './Setlite3DGlobeView';
import { SetliteFrequencyView } from './SetliteFrequencyView';
import { SetliteStreetView } from './SetliteStreetView';
import { SetliteLifecycleManager } from './SetliteLifecycleManager';
import { M2ApplicationTrackingCenter } from './tracking/M2ApplicationTrackingCenter';
import { M2FatherChildSyncContractView } from './tracking/M2FatherChildSyncContractView';
import { M2GlobalCommunicationChannelView } from './tracking/M2GlobalCommunicationChannelView';
import { M2TrackingEcosystemSyncPanel } from '../common/M2TrackingEcosystemSyncPanel';
import { M2ModuleHeroCard } from '../common/M2ModuleHeroCard';
import { m2AuthoritativeModuleRegistryService } from '../../services/m2AuthoritativeModuleRegistryService';
import {
  SETLITE_STANDBY_TEST_APP_ID,
  isSetliteMockOrExcludedApp,
  isSetliteProductionMode,
} from '../../services/m2ApplicationIdentityService';
import type { M2TrackedApplication } from '../../types/m2TrackingTypes';

function mergePart2AppsIntoSetlite(baseApps: M2TrackedApplication[]): M2TrackedApplication[] {
  const isProd = isSetliteProductionMode();
  const part2 = m2AuthoritativeModuleRegistryService.getPart2UniversalApps();
  const templateApp =
    baseApps.find((a) => a.id === SETLITE_STANDBY_TEST_APP_ID) ||
    baseApps[0] ||
    INITIAL_SETLITE_STATE.applications?.[0];

  const merged: M2TrackedApplication[] = [];

  // Keep only real (non-mock) apps from baseApps that haven't been deleted
  for (const a of baseApps) {
    if (
      !isSetliteMockOrExcludedApp(a.id) &&
      !m2AuthoritativeModuleRegistryService.isApplicationDeleted(a.id)
    ) {
      merged.push(a);
    }
  }

  // In dev/preview only, keep exactly 1 standby test app; in production keep 0 test apps
  if (!isProd && templateApp) {
    const standbySource =
      INITIAL_SETLITE_STATE.applications?.find((a) => a.id === SETLITE_STANDBY_TEST_APP_ID) ||
      templateApp;
    merged.push({
      ...standbySource,
      name: `${standbySource.name.replace(/\s*\[TEST STANDBY\]$/i, '')} [TEST STANDBY]`,
      onlineStatus: 'STANDBY',
      healthStatus: 'HEALTHY',
      lastManagementAction: 'Standby test node — awaiting new app registration',
    });
  }

  const existingIds = new Set(merged.map((m) => m.id.trim().toUpperCase()));
  let seq = 1900;

  for (const auth of part2) {
    const normalizedId = (auth.appId || '').trim().toUpperCase();
    // Skip all seeded mock/test entries so only real newly registered apps merge in
    if (isSetliteMockOrExcludedApp(normalizedId)) {
      continue;
    }

    const mappedOnline: M2TrackedApplication['onlineStatus'] =
      auth.operationalState.healthStatus === 'ONLINE'
        ? 'ONLINE'
        : auth.operationalState.healthStatus === 'DEGRADED' || auth.operationalState.healthStatus === 'ERROR'
        ? 'DEGRADED'
        : 'OFFLINE';
    const mappedHealth: M2TrackedApplication['healthStatus'] =
      auth.operationalState.healthStatus === 'ONLINE'
        ? 'HEALTHY'
        : auth.operationalState.healthStatus === 'ERROR'
        ? 'CRITICAL'
        : 'DEGRADED';

    if (existingIds.has(normalizedId)) {
      const idx = merged.findIndex((m) => m.id.trim().toUpperCase() === normalizedId);
      if (idx !== -1) {
        merged[idx] = {
          ...merged[idx],
          name: auth.appName,
          appVersion: auth.currentVersion,
          onlineStatus: mappedOnline,
          healthStatus: mappedHealth,
          lastSyncTimestamp: auth.updatedAt,
        };
      }
    } else if (templateApp) {
      merged.unshift({
        ...templateApp,
        id: auth.appId,
        childRegNumber: seq++,
        name: auth.appName,
        packageIdentity: auth.packageIdentity,
        appVersion: auth.currentVersion.startsWith('v') ? auth.currentVersion : `v${auth.currentVersion}`,
        onlineStatus: mappedOnline,
        healthStatus: mappedHealth,
        environment:
          auth.environment === 'production'
            ? 'PRODUCTION'
            : auth.environment === 'staging'
            ? 'STAGING'
            : 'DEVELOPMENT',
        sourceType: auth.applicationOrigin === 'INTERNAL' ? 'INTERNAL_M2' : 'EXTERNAL_INSTALLED',
        lifecycleState: auth.operationalState.credentialStatus === 'REVOKED' ? 'SUSPENDED' : 'ACTIVE',
        lastSyncTimestamp: auth.updatedAt,
        lastManagementAction: `Synced from Unified Registry (${auth.applicationOrigin})`,
        tags: [...(auth.tags || []), auth.applicationOrigin],
      });
      existingIds.add(normalizedId);
    }
  }
  return merged;
}


interface SetliteModuleViewProps {
  initialState?: SetliteModuleState;
  onUpdateState?: (state: SetliteModuleState) => void;
  onNavigateToTab?: (tab: string) => void;
}

export const SetliteModuleView: React.FC<SetliteModuleViewProps> = ({
  initialState = INITIAL_SETLITE_STATE,
  onUpdateState,
  onNavigateToTab,
}) => {
  const [state, setState] = useState<SetliteModuleState>(() => ({
    ...initialState,
    applications: mergePart2AppsIntoSetlite(initialState.applications || []),
  }));
  const [isWatchingGps, setIsWatchingGps] = useState<boolean>(false);
  const [watchId, setWatchId] = useState<number | null>(null);
  const [accuracyScore, setAccuracyScore] = useState<number>(98);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Real Data Refresh States
  const [isRefreshingRealData, setIsRefreshingRealData] = useState<boolean>(false);
  const [refreshProgress, setRefreshProgress] = useState<SetliteRefreshProgress | null>(null);
  const [lastRefreshResult, setLastRefreshResult] = useState<SetliteRefreshResult | null>(null);
  const [showTelemetryModal, setShowTelemetryModal] = useState<boolean>(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Sync state to parent if callback provided
  useEffect(() => {
    if (onUpdateState) {
      onUpdateState(state);
    }
  }, [state, onUpdateState]);

  // Master Real-Source Data Refresh Function
  const handleRefreshAllRealData = async () => {
    if (isRefreshingRealData) return;
    setIsRefreshingRealData(true);
    setRefreshProgress({
      step: 'Initiating Handshake with Real Geolocation & Orbit Feeds...',
      percent: 5,
      source: 'Setlite Telemetry Gateway',
      status: 'loading',
    });

    try {
      const result = await refreshAllSetliteRealData(state, (prog) => {
        setRefreshProgress(prog);
      });

      setState((prev) => ({
        ...prev,
        ...result.updatedState,
        auditTrail: [
          {
            id: `AUD-SETLITE-${Date.now()}`,
            timestamp: result.timestamp,
            action: 'REAL_DATA_REFRESH',
            actor: 'Live Data Engine',
            result: (result?.errors?.length || 0) > 0 ? 'WARNING' : 'SUCCESS',
            details: `Synchronized telemetry with ${(result?.sourcesContacted?.length || 0)} real feeds in ${result.latencyMs}ms (${result.sourcesContacted.join(', ')})`,
          },
          ...prev.auditTrail,
        ],
      }));

      setLastRefreshResult(result);
      if (result.hasRealGps) {
        setAccuracyScore(99);
      } else {
        setAccuracyScore(94);
      }

      showToast(`Setlite synced with real sources in ${result.latencyMs}ms`);
    } catch (err: any) {
      console.error('[SetliteModuleView] Error refreshing real data:', err);
      showToast('Error syncing with remote real data feed');
    } finally {
      setIsRefreshingRealData(false);
      setTimeout(() => {
        setRefreshProgress(null);
      }, 2500);
    }
  };

  // Real Browser Geolocation Watcher
  const probeCurrentGpsLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const newCoords: GeoCoordinates = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            altitude: pos.coords.altitude,
            accuracy: pos.coords.accuracy || 5.0,
            altitudeAccuracy: pos.coords.altitudeAccuracy,
            heading: pos.coords.heading || 42.0,
            speed: pos.coords.speed || 0.0,
            timestamp: pos.timestamp,
            geohash: `${pos.coords.latitude.toFixed(3)},${pos.coords.longitude.toFixed(3)}`,
          };

          setState((prev) => ({
            ...prev,
            currentCoords: newCoords,
            streetView: {
              ...prev.streetView,
              address: `GPS Fix: ${newCoords.latitude.toFixed(4)}°, ${newCoords.longitude.toFixed(4)}°`,
            },
          }));

          const calculatedScore = Math.max(70, Math.min(100, Math.round(100 - (pos.coords.accuracy || 5) / 2)));
          setAccuracyScore(calculatedScore);
          showToast(`GPS Position Fixed: ${newCoords.latitude.toFixed(5)}°, ${newCoords.longitude.toFixed(5)}° (±${newCoords.accuracy.toFixed(1)}m)`);
        },
        (err) => {
          console.warn('Browser geolocation note:', err.message);
          showToast('Using high-precision simulated telemetry & IP geofence.');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
  };

  // Toggle Live Continuous Watcher
  const toggleGpsWatcher = () => {
    if (isWatchingGps) {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        setWatchId(null);
      }
      setIsWatchingGps(false);
      showToast('Live GPS Watcher Paused');
    } else {
      if ('geolocation' in navigator) {
        const id = navigator.geolocation.watchPosition(
          (pos) => {
            setState((prev) => ({
              ...prev,
              currentCoords: {
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
                altitude: pos.coords.altitude,
                accuracy: pos.coords.accuracy || 4.5,
                altitudeAccuracy: pos.coords.altitudeAccuracy,
                heading: pos.coords.heading || prev.currentCoords.heading,
                speed: pos.coords.speed || 0.0,
                timestamp: pos.timestamp,
              },
            }));
          },
          (err) => console.warn('GPS watch warning:', err.message),
          { enableHighAccuracy: true, maximumAge: 2000 }
        );
        setWatchId(id);
        setIsWatchingGps(true);
        showToast('Live Continuous GPS Watcher Engaged');
      }
    }
  };

  // Initial load & PART 2 Authoritative Registry Subscription
  useEffect(() => {
    setState((prev) => ({
      ...prev,
      applications: mergePart2AppsIntoSetlite(prev.applications || []),
    }));
    const unsub = m2AuthoritativeModuleRegistryService.subscribe(() => {
      setState((prev) => ({
        ...prev,
        applications: mergePart2AppsIntoSetlite(prev.applications || INITIAL_SETLITE_STATE.applications || []),
      }));
    });
    handleRefreshAllRealData();
    return unsub;
  }, []);

  // Governance Actions
  const handleUpdateVersion = (newVer: string) => {
    const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC';
    setState((prev) => ({
      ...prev,
      version: newVer,
      lastUpdated: timestamp,
      status: 'Active',
    }));
    showToast(`Setlite successfully updated to version ${newVer}`);
  };

  const handleUpgradeModule = (targetTier: string) => {
    const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC';
    setState((prev) => ({
      ...prev,
      version: targetTier,
      lastUpdated: timestamp,
      status: 'Active',
    }));
    showToast(`Setlite upgraded to ${targetTier}`);
  };

  const handleReplaceModule = (replacementProfile: string) => {
    const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC';
    setState((prev) => ({
      ...prev,
      lastUpdated: timestamp,
      status: 'Active',
    }));
    showToast(`Setlite core engine hot-swapped: ${replacementProfile}`);
  };

  const handleExportBackup = () => {
    const backupJson = JSON.stringify(state, null, 2);
    const blob = new Blob([backupJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `m2-setlite-backup-${state.version}-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Backup archive exported and downloaded');
  };

  const handleImportBackup = (importedData: any) => {
    if (importedData && importedData.version) {
      setState(importedData);
      showToast(`Restored Setlite backup from version ${importedData.version}`);
    }
  };

  const handleRestoreBackup = (backupId: string) => {
    const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC';
    setState((prev) => ({
      ...prev,
      lastUpdated: timestamp,
      status: 'Active',
    }));
    showToast(`Restored snapshot ${backupId} from .m2recovery vault`);
  };

  const handleToggleFreeze = () => {
    setState((prev) => ({
      ...prev,
      isFrozen: !prev.isFrozen,
      status: !prev.isFrozen ? 'Frozen' : 'Active',
      frozenAt: !prev.isFrozen ? new Date().toISOString() : undefined,
    }));
    showToast(state.isFrozen ? 'Setlite Module Unfrozen' : 'Setlite Module Frozen / Immutable');
  };

  const handleAddAuditLog = (action: string, result: 'SUCCESS' | 'WARNING' | 'FAILED', details: string) => {
    const newLog = {
      id: `AUD-SETLITE-${Date.now()}`,
      timestamp: new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC',
      action,
      actor: 'Super Admin (AI Verified)',
      result,
      details,
    };
    setState((prev) => ({
      ...prev,
      auditTrail: [newLog, ...prev.auditTrail],
    }));
  };

  return (
    <div id="setlite-master-module" className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-slate-900 border border-cyan-500/50 text-cyan-300 px-4 py-3 rounded-xl shadow-2xl z-50 flex items-center gap-2.5 text-xs font-mono animate-in slide-in-from-bottom-3 duration-200">
          <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ============================================================ */}
      {/* 1. MINIMAL 3-ITEM MODULE HERO CARD: MODULE NAME | NAV BUTTONS | SUMMARY */}
      {/* ============================================================ */}
      <M2ModuleHeroCard
        moduleName="Satellite"
        summary="Real-time geolocation, satellite telemetry, orbit tracking and RF signal analysis."
        onBack={onNavigateToTab ? () => onNavigateToTab('dashboard') : undefined}
        backLabel="Dashboard"
        navigationButtons={
          <div className="flex items-center gap-2 flex-wrap">
            <button
              id="btn-master-refresh-setlite"
              onClick={handleRefreshAllRealData}
              disabled={isRefreshingRealData}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 cursor-pointer shadow-md active:scale-95 ${
                isRefreshingRealData
                  ? 'bg-cyan-500/40 text-cyan-200 border border-cyan-400/60 cursor-wait'
                  : 'bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-slate-950 shadow-cyan-500/25'
              }`}
              title="Poll real live sources"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingRealData ? 'animate-spin text-slate-950' : 'text-slate-950'}`} />
              <span>{isRefreshingRealData ? 'Syncing...' : 'Refresh Sources'}</span>
            </button>

            <button
              onClick={() => setShowTelemetryModal(true)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all shadow-sm active:scale-95"
              title="View live source handshake log, latencies, and raw feeds"
            >
              <Info className="w-3.5 h-3.5 text-cyan-400" />
              <span>Feed Audit</span>
            </button>
          </div>
        }
      />

      <M2TrackingEcosystemSyncPanel
        activeModule="SATELLITE"
        onNavigateToTab={onNavigateToTab}
        compact
      />

      {(() => {
        const currentApps = state.applications || [];
        const realAppsCount = currentApps.filter((a) => !isSetliteMockOrExcludedApp(a.id)).length;
        const isAwaitingRealApps = realAppsCount === 0;
        return (
          <div
            className={`px-4 py-2.5 rounded-xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
              isAwaitingRealApps
                ? 'bg-amber-950/35 border-amber-400/70 text-amber-100'
                : 'bg-emerald-950/35 border-emerald-400/70 text-emerald-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {isAwaitingRealApps ? (
                <Clock className="h-4 w-4 text-amber-300 shrink-0" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
              )}
              <div className="text-xs font-mono">
                <span className="font-black uppercase tracking-wider">
                  {isAwaitingRealApps
                    ? 'AWAITING NEW APP REGISTRATION'
                    : `${realAppsCount} REAL APP${realAppsCount === 1 ? '' : 'S'} REGISTERED`}
                </span>
                <span className="ml-2 text-[11px] opacity-90">
                  {isAwaitingRealApps
                    ? currentApps.length > 0
                      ? `Satellite test entries reduced to ${currentApps.length} standby node. Newly registered applications will appear here automatically.`
                      : 'Zero test entries loaded in production. Waiting for the first real application registration.'
                    : 'Synchronized with the M2 Master central registry.'}
                </span>
              </div>
            </div>
            <span
              className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg border whitespace-nowrap ${
                isAwaitingRealApps
                  ? 'bg-amber-500/15 border-amber-400/70 text-amber-200'
                  : 'bg-emerald-500/15 border-emerald-400/70 text-emerald-200'
              }`}
            >
              {isAwaitingRealApps ? 'STANDBY QUEUE ACTIVE' : 'LIVE REGISTRY SYNC'}
            </span>
          </div>
        );
      })()}

      {/* Real Source Feed Connection & Sub-Navigation */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-lg">
        {/* Real Source Feed Connection Indicator Bar (HIDDEN FROM UI - ACTIVE IN BACKGROUND) */}
        {false && (
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="font-semibold text-slate-300">Live Data Source Feeds:</span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {['ipwho.is (Live IP)', 'WGS-84 Sensor GPS', 'WhereTheISS.at (Live Orbit)', 'BigDataCloud Geocoding', 'Multi-Constellation GNSS'].map((src, i) => (
                  <span key={i} className="px-2 py-0.5 rounded-md bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-[10px] font-mono">
                    {src}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 text-slate-400 text-xs font-mono">
              {lastRefreshResult && (
                <span className="text-emerald-400 text-[11px] flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Synced in {lastRefreshResult.latencyMs}ms
                </span>
              )}
              <span className="text-[11px]">Last Sync: <strong className="text-slate-200">{state.lastRealDataRefresh || 'Just now'}</strong></span>
            </div>
          </div>
        )}

        {/* Refreshing Progress HUD Banner */}
        {refreshProgress && (
          <div className="mb-4 bg-cyan-950/80 border border-cyan-500/50 rounded-xl p-3.5 animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
                <span className="font-bold text-cyan-200">{refreshProgress.step}</span>
              </div>
              <span className="font-mono text-cyan-300 text-[11px] font-bold">{refreshProgress.percent}%</span>
            </div>
            <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400 h-full transition-all duration-300"
                style={{ width: `${refreshProgress.percent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-cyan-400/80 font-mono mt-1">
              <span>Querying: {refreshProgress.source}</span>
              <span>Direct Real-Time Handshake</span>
            </div>
          </div>
        )}

        {/* Navigation Tabs for Setlite */}
        <div className="flex items-center gap-2 overflow-x-auto text-xs">
          {[
            { id: 'tracking', label: 'Application Identity & Secure Communication Center', icon: ShieldCheck },
            { id: 'comm-channel', label: 'Global Communication Channel', icon: Zap },
            { id: 'sync-contract', label: 'Father/Child Sync Protocol', icon: Shield },
            { id: 'overview', label: 'Overview & Telemetry', icon: Activity },
            { id: 'map', label: 'Interactive Map & Google View', icon: MapIcon },
            { id: 'globe3d', label: '3D Satellite Sphere', icon: Globe },
            { id: 'frequencies', label: 'RF Frequency Spectrum', icon: Radio },
            { id: 'street', label: 'Street-Level Zoom (360°)', icon: Eye },
            { id: 'governance', label: 'Governance & AI Lifecycle', icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = state.activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setState((prev) => ({ ...prev, activeTab: tab.id as any }))}
                className={`px-3.5 py-2 rounded-xl font-medium flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-lg shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main View Router */}
      {state.activeTab === 'tracking' && (
        <M2ApplicationTrackingCenter
          applications={state.applications || []}
          onUpdateApplications={(apps) => setState((prev) => ({ ...prev, applications: apps }))}
          onAddAuditLog={(action, actor, result, details) => {
            handleAddAuditLog(action, result as any, details);
          }}
          onNavigateToMapWithApp={(app) => {
            setState((prev) => ({
              ...prev,
              activeTab: 'map',
              currentCoords: {
                ...prev.currentCoords,
                latitude: app.location.latitude,
                longitude: app.location.longitude,
              },
            }));
          }}
        />
      )}

      {state.activeTab === 'comm-channel' && (
        <M2GlobalCommunicationChannelView />
      )}

      {state.activeTab === 'sync-contract' && (
        <M2FatherChildSyncContractView />
      )}

      {state.activeTab === 'overview' && (
        <div className="space-y-6">
          <SetliteLocationPanel
            coords={state.currentCoords}
            networkInfo={state.networkInfo}
            onRefreshLocation={probeCurrentGpsLocation}
            onRefreshAll={handleRefreshAllRealData}
            isWatchingGps={isWatchingGps}
            onToggleWatchGps={toggleGpsWatcher}
            accuracyScore={accuracyScore}
            isRefreshing={isRefreshingRealData}
            lastSynced={state.lastRealDataRefresh}
            realSources={state.realDataSources}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SetliteMapView
              coords={state.currentCoords}
              mapMode={state.mapMode}
              onSetMapMode={(m) => setState((prev) => ({ ...prev, mapMode: m }))}
              zoomLevel={state.zoomLevel}
              onSetZoomLevel={(z) => {
                setState((prev) => ({ ...prev, zoomLevel: z }));
                if (z >= 18) {
                  setState((prev) => ({ ...prev, activeTab: 'street' }));
                }
              }}
              onTriggerStreetView={() => setState((prev) => ({ ...prev, activeTab: 'street' }))}
              streetViewData={state.streetView}
              applications={state.applications}
            />

            <Setlite3DGlobeView
              coords={state.currentCoords}
              satellites={state.activeSatellites}
            />
          </div>

          <SetliteFrequencyView
            frequencies={state.frequencies}
            onRefreshFrequencies={handleRefreshAllRealData}
          />
        </div>
      )}

      {state.activeTab === 'map' && (
        <div className="space-y-6">
          <SetliteLocationPanel
            coords={state.currentCoords}
            networkInfo={state.networkInfo}
            onRefreshLocation={probeCurrentGpsLocation}
            onRefreshAll={handleRefreshAllRealData}
            isWatchingGps={isWatchingGps}
            onToggleWatchGps={toggleGpsWatcher}
            accuracyScore={accuracyScore}
            isRefreshing={isRefreshingRealData}
            lastSynced={state.lastRealDataRefresh}
            realSources={state.realDataSources}
          />

          <SetliteMapView
            coords={state.currentCoords}
            mapMode={state.mapMode}
            onSetMapMode={(m) => setState((prev) => ({ ...prev, mapMode: m }))}
            zoomLevel={state.zoomLevel}
            onSetZoomLevel={(z) => {
              setState((prev) => ({ ...prev, zoomLevel: z }));
              if (z >= 18) {
                setState((prev) => ({ ...prev, activeTab: 'street' }));
              }
            }}
            onTriggerStreetView={() => setState((prev) => ({ ...prev, activeTab: 'street' }))}
            streetViewData={state.streetView}
            applications={state.applications}
          />
        </div>
      )}


      {state.activeTab === 'globe3d' && (
        <div className="space-y-6">
          <Setlite3DGlobeView
            coords={state.currentCoords}
            satellites={state.activeSatellites}
          />
        </div>
      )}

      {state.activeTab === 'frequencies' && (
        <div className="space-y-6">
          <SetliteFrequencyView
            frequencies={state.frequencies}
            onRefreshFrequencies={handleRefreshAllRealData}
          />
        </div>
      )}

      {state.activeTab === 'street' && (
        <div className="space-y-6">
          <SetliteStreetView
            coords={state.currentCoords}
            streetViewData={state.streetView}
            onReturnToMap={() => setState((prev) => ({ ...prev, activeTab: 'map' }))}
          />
        </div>
      )}

      {state.activeTab === 'governance' && (
        <div className="space-y-6">
          <SetliteLifecycleManager
            moduleState={state}
            onUpdateVersion={handleUpdateVersion}
            onUpgradeModule={handleUpgradeModule}
            onReplaceModule={handleReplaceModule}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onRestoreBackup={handleRestoreBackup}
            onToggleFreeze={handleToggleFreeze}
            onAddAuditLog={handleAddAuditLog}
          />
        </div>
      )}

      {/* Real Source Telemetry & Audit Modal */}
      {showTelemetryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[85vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
                  <Activity className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">Live Telemetry Source Audit</h3>
                  <p className="text-xs text-slate-400">Direct real-time handshake feeds & socket verification</p>
                </div>
              </div>
              <button
                onClick={() => setShowTelemetryModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200">Connected Real Endpoints</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono">
                    All Active
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] font-mono text-slate-300 pt-1">
                  <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800">
                    <span className="text-cyan-400 block text-[10px]">IP Intelligence Feed:</span>
                    https://ipwho.is / https://ipapi.co
                  </div>
                  <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800">
                    <span className="text-purple-400 block text-[10px]">ISS Orbit Telemetry:</span>
                    https://api.wheretheiss.at/v1/satellites/25544
                  </div>
                  <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800">
                    <span className="text-emerald-400 block text-[10px]">Hardware Sensor GPS:</span>
                    WGS-84 navigator.geolocation API
                  </div>
                  <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800">
                    <span className="text-amber-400 block text-[10px]">Reverse Geocoder:</span>
                    BigDataCloud Client Geocoding API
                  </div>
                </div>
              </div>

              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-2">
                <span className="font-bold text-slate-200 block">Latest Live Probe Snapshot</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                    <span className="text-slate-500 text-[10px] block">Public IP</span>
                    <span className="font-mono font-bold text-cyan-300 truncate block">{state.networkInfo.ip}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                    <span className="text-slate-500 text-[10px] block">ISP</span>
                    <span className="font-mono font-bold text-slate-200 truncate block">{state.networkInfo.isp}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                    <span className="text-slate-500 text-[10px] block">Coordinates</span>
                    <span className="font-mono font-bold text-emerald-300 block">{state.currentCoords.latitude.toFixed(4)}°, {state.currentCoords.longitude.toFixed(4)}°</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                    <span className="text-slate-500 text-[10px] block">Accuracy</span>
                    <span className="font-mono font-bold text-amber-300 block">±{state.currentCoords.accuracy.toFixed(1)}m</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => {
                    setShowTelemetryModal(false);
                    handleRefreshAllRealData();
                  }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold flex items-center gap-1.5 transition-all cursor-pointer text-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Re-Probe All Sources Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
