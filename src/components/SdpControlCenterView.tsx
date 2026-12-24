import React, { useState } from 'react';
import {
  Smartphone,
  ShieldCheck,
  MapPin,
  Radio,
  Layers,
  Send,
  Sparkles,
  RefreshCw,
  Plus,
  Download,
  Info,
} from 'lucide-react';
import {
  SdpDeviceRecord,
  SdpModuleState,
  SdpConsentAgreement,
  SdpDispatchCommand,
  SdpLocationHistoryItem,
} from '../types';
import { SdpHeader } from './sdp/SdpHeader';
import { M2ModuleHeroCard } from './common/M2ModuleHeroCard';
import { SdpDeviceRegistryView } from './sdp/SdpDeviceRegistryView';
import { SdpConsentManagerView } from './sdp/SdpConsentManagerView';
import { SdpLocationMapView } from './sdp/SdpLocationMapView';
import { SdpDevicePresenceEngineView } from './sdp/SdpDevicePresenceEngineView';
import { SdpChildAppMonitorView } from './sdp/SdpChildAppMonitorView';
import { SdpParentChildCommView } from './sdp/SdpParentChildCommView';
import {
  SdpRegisterModal,
  SdpDispatchModal,
  SdpExportModal,
} from './sdp/SdpModals';

interface SdpControlCenterViewProps {
  initialState?: SdpModuleState;
  onUpdateState?: (newState: SdpModuleState) => void;
}

export const SdpControlCenterView: React.FC<SdpControlCenterViewProps> = ({
  initialState,
  onUpdateState,
}) => {
  // Pull initial state from props or import defaults
  const [moduleState, setModuleState] = useState<SdpModuleState>(() => {
    if (initialState) return initialState;
    const { initialSdpModuleState } = require('../data/sdpData');
    return initialSdpModuleState;
  });

  const [activeSubTab, setActiveSubTab] = useState<
    'REGISTRY' | 'CONSENT' | 'LOCATION' | 'PRESENCE' | 'CHILD_APPS' | 'COMMUNICATION'
  >('REGISTRY');

  // Modal visibility states
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // 1. Device Registration Handler
  const handleRegisterDevice = (newDev: Partial<SdpDeviceRecord>) => {
    setModuleState((prev) => {
      const fullDev = newDev as SdpDeviceRecord;
      const updatedDevices = [fullDev, ...prev.devices];
      const newAgreement: SdpConsentAgreement = {
        consentId: `CSN-${Math.floor(1000 + Math.random() * 9000)}`,
        deviceId: fullDev.deviceId,
        deviceName: fullDev.deviceName,
        grantedBy: fullDev.consentAgreedBy || 'Primary User',
        grantedAt: fullDev.consentGrantedAt || new Date().toISOString(),
        permissionLevel: (fullDev.locationPermissionStatus as any) || 'ALLOW_WHILE_USING',
        whatInformation: [
          'Device hardware identifier, OS platform & build version',
          'Battery percentage, charging state & CPU load',
          'Network connection type & IP reachability',
          fullDev.locationPermissionStatus !== 'DENY'
            ? 'GPS latitude/longitude & accuracy radius'
            : 'No location tracking requested',
        ],
        whyRequired: [
          'M2 child application health diagnostics',
          'Automated over-the-air patch synchronization',
          'Fleet telemetry & connection integrity verification',
        ],
        whereStored: 'Encrypted M2-Master Zero-Knowledge Local Vault',
        whoCanAccess: 'Authorized Enterprise Administrator only',
        howLongRetained: fullDev.locationRetentionPolicy === 'EPHEMERAL' ? 'Ephemeral' : '24 Hours',
        howToRevoke: 'Instant 1-click revocation in M2-SDP Settings or target device OS settings',
        digitalSignatureSha256: `sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`,
        status: 'ACTIVE',
      };

      const updated = {
        ...prev,
        devices: updatedDevices,
        consentAgreements: [newAgreement, ...prev.consentAgreements],
        totalRegisteredDevices: updatedDevices.length,
        onlineDevicesCount: updatedDevices.filter((d) => d.isDeviceOnline).length,
        locationPermittedDevicesCount: updatedDevices.filter(
          (d) => d.locationPermissionStatus !== 'DENY'
        ).length,
      };
      if (onUpdateState) onUpdateState(updated);
      return updated;
    });
  };

  // 2. Toggle Monitoring State
  const handleToggleMonitoring = (deviceId: string) => {
    setModuleState((prev) => {
      const updatedDevices = prev.devices.map((d) => {
        if (d.deviceId === deviceId) {
          const nextStatus = d.monitoringStatus === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
          return {
            ...d,
            monitoringStatus: nextStatus as any,
          };
        }
        return d;
      });
      const updated = { ...prev, devices: updatedDevices };
      if (onUpdateState) onUpdateState(updated);
      return updated;
    });
  };

  // 3. Delete / Revoke Device
  const handleDeleteDevice = (deviceId: string) => {
    setModuleState((prev) => {
      const updatedDevices = prev.devices.filter((d) => d.deviceId !== deviceId);
      const updatedAgreements = prev.consentAgreements.filter((a) => a.deviceId !== deviceId);
      const updated = {
        ...prev,
        devices: updatedDevices,
        consentAgreements: updatedAgreements,
        totalRegisteredDevices: updatedDevices.length,
        onlineDevicesCount: updatedDevices.filter((d) => d.isDeviceOnline).length,
        locationPermittedDevicesCount: updatedDevices.filter(
          (d) => d.locationPermissionStatus !== 'DENY'
        ).length,
      };
      if (onUpdateState) onUpdateState(updated);
      return updated;
    });
  };

  // 4. Revoke Consent Agreement
  const handleRevokeConsent = (consentId: string) => {
    setModuleState((prev) => {
      const targetAg = prev.consentAgreements.find((a) => a.consentId === consentId);
      const updatedAgreements = prev.consentAgreements.map((a) =>
        a.consentId === consentId ? { ...a, status: 'REVOKED' as const } : a
      );
      const updatedDevices = prev.devices.map((d) => {
        if (targetAg && d.deviceId === targetAg.deviceId) {
          return {
            ...d,
            locationPermissionStatus: 'REVOKED' as const,
            isLocationAvailable: false,
            location: undefined,
          };
        }
        return d;
      });

      const updated = {
        ...prev,
        consentAgreements: updatedAgreements,
        devices: updatedDevices,
        locationPermittedDevicesCount: updatedDevices.filter(
          (d) => d.locationPermissionStatus !== 'DENY' && d.locationPermissionStatus !== 'REVOKED'
        ).length,
      };
      if (onUpdateState) onUpdateState(updated);
      return updated;
    });
  };

  // 5. Toggle Location Permission
  const handleToggleLocationPermission = (deviceId: string, enabled: boolean) => {
    setModuleState((prev) => {
      const updatedDevices = prev.devices.map((d) => {
        if (d.deviceId === deviceId) {
          return {
            ...d,
            locationPermissionStatus: (enabled ? 'ALLOW_ALWAYS' : 'DENY') as any,
            isLocationAvailable: enabled,
          };
        }
        return d;
      });
      const updated = {
        ...prev,
        devices: updatedDevices,
        locationPermittedDevicesCount: updatedDevices.filter(
          (d) => d.locationPermissionStatus !== 'DENY' && d.locationPermissionStatus !== 'REVOKED'
        ).length,
      };
      if (onUpdateState) onUpdateState(updated);
      return updated;
    });
  };

  // 6. Pause Location
  const handlePauseLocation = (deviceId: string, isPaused: boolean) => {
    setModuleState((prev) => {
      const updatedDevices = prev.devices.map((d) => {
        if (d.deviceId === deviceId) {
          return {
            ...d,
            isLocationPaused: isPaused,
          };
        }
        return d;
      });
      const updated = { ...prev, devices: updatedDevices };
      if (onUpdateState) onUpdateState(updated);
      return updated;
    });
  };

  // 7. Delete Location History
  const handleDeleteLocationHistory = (deviceId?: string) => {
    setModuleState((prev) => {
      const updatedDevices = prev.devices.map((d) => {
        if (!deviceId || d.deviceId === deviceId) {
          return {
            ...d,
            location: d.location
              ? {
                  ...d.location,
                  displayStatus: 'LOCATION_UNAVAILABLE' as const,
                  lastUpdateRelative: 'Purged',
                }
              : undefined,
          };
        }
        return d;
      });
      const updated = { ...prev, devices: updatedDevices, locationHistory: [] };
      if (onUpdateState) onUpdateState(updated);
      return updated;
    });
  };

  // 8. Update Retention Policy
  const handleUpdateRetentionPolicy = (deviceId: string, policy: any) => {
    setModuleState((prev) => {
      const updatedDevices = prev.devices.map((d) => {
        if (d.deviceId === deviceId) {
          return {
            ...d,
            locationRetentionPolicy: policy,
          };
        }
        return d;
      });
      const updated = { ...prev, devices: updatedDevices };
      if (onUpdateState) onUpdateState(updated);
      return updated;
    });
  };

  // 9. Dispatch Command
  const handleDispatchCommand = (targetDeviceId: string, type: any, payload: any) => {
    const target = moduleState.devices.find((d) => d.deviceId === targetDeviceId);
    const newDispatch: SdpDispatchCommand = {
      dispatchId: `DSP-CMD-${Math.floor(1000 + Math.random() * 9000)}`,
      targetDeviceId,
      targetDeviceName: target?.deviceName || 'Target Node',
      commandType: type,
      priority: 'HIGH',
      dispatchedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      dispatchedBy: 'M2 Master Super Admin',
      payload,
      cryptographicToken: `m2-sig-${Math.random().toString(36).substring(2, 15)}`,
      validationStatus: 'VALIDATED_BY_CHILD',
      childExecutionResult: `Child runtime successfully received ${type} instruction and queued execution.`,
    };

    setModuleState((prev) => {
      const updated = {
        ...prev,
        dispatches: [newDispatch, ...prev.dispatches],
      };
      if (onUpdateState) onUpdateState(updated);
      return updated;
    });
  };

  // 10. Refresh Heartbeats
  const handleRefreshHeartbeats = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setModuleState((prev) => ({
        ...prev,
        lastHeartbeatSweep: 'Just now',
        devices: prev.devices.map((d) => ({
          ...d,
          lastSeen: 'Active Just Now',
          isDeviceOnline: true,
        })),
      }));
    }, 1000);
  };

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      {/* 1. Static Navigation Header */}
      <M2ModuleHeroCard
        moduleName="Secure Device Protocol"
        moduleId="MOD-SDP"
        summary="Enterprise device presence, consent verification and telemetry dispatch center."
        navigationButtons={
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setIsRegisterModalOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-cyan-600/30 hover:bg-cyan-600/40 text-cyan-200 border border-cyan-500/40 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register</span>
            </button>
            <button
              type="button"
              onClick={() => setIsDispatchModalOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-750 transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5 text-indigo-400" />
              <span>Dispatch</span>
            </button>
            <button
              type="button"
              onClick={() => setIsExportModalOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-750 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={handleRefreshHeartbeats}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-750 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>
          </div>
        }
      />

      {/* 2. Sub-Navigation Tabs Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-1.5 shadow-lg flex flex-wrap items-center gap-1.5">
        <button
          onClick={() => setActiveSubTab('REGISTRY')}
          className={`flex-1 min-w-[130px] px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeSubTab === 'REGISTRY'
              ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.4)]'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Smartphone className="w-4 h-4" />
          <span>Device Registry</span>
          <span className="text-[10px] opacity-80">({(moduleState?.devices?.length || 0)})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('CONSENT')}
          className={`flex-1 min-w-[130px] px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeSubTab === 'CONSENT'
              ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>User Consent</span>
          <span className="text-[10px] opacity-80">({(moduleState?.consentAgreements?.length || 0)})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('LOCATION')}
          className={`flex-1 min-w-[130px] px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeSubTab === 'LOCATION'
              ? 'bg-indigo-500 text-slate-950 shadow-[0_0_15px_rgba(99,102,241,0.4)]'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Location Radar</span>
        </button>

        <button
          onClick={() => setActiveSubTab('PRESENCE')}
          className={`flex-1 min-w-[130px] px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeSubTab === 'PRESENCE'
              ? 'bg-purple-500 text-slate-950 shadow-[0_0_15px_rgba(168,85,247,0.4)]'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Radio className="w-4 h-4" />
          <span>3-Tier Presence</span>
        </button>

        <button
          onClick={() => setActiveSubTab('CHILD_APPS')}
          className={`flex-1 min-w-[130px] px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeSubTab === 'CHILD_APPS'
              ? 'bg-fuchsia-500 text-slate-950 shadow-[0_0_15px_rgba(217,70,239,0.4)]'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Child Apps</span>
        </button>

        <button
          onClick={() => setActiveSubTab('COMMUNICATION')}
          className={`flex-1 min-w-[130px] px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeSubTab === 'COMMUNICATION'
              ? 'bg-amber-500 text-slate-950 shadow-[0_0_15px_rgba(245,158,11,0.4)]'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Send className="w-4 h-4" />
          <span>Dispatches</span>
          <span className="text-[10px] opacity-80">({(moduleState?.dispatches?.length || 0)})</span>
        </button>
      </div>

      {/* 3. Sub-View Content Router */}
      <div className="transition-all">
        {activeSubTab === 'REGISTRY' && (
          <SdpDeviceRegistryView
            devices={moduleState.devices}
            onSelectDevice={(d) => {
              setActiveSubTab('LOCATION');
            }}
            onToggleMonitoring={handleToggleMonitoring}
            onOpenRegisterModal={() => setIsRegisterModalOpen(true)}
            onDeleteDevice={handleDeleteDevice}
            onOpenConsentModal={(d) => {
              setActiveSubTab('CONSENT');
            }}
          />
        )}

        {activeSubTab === 'CONSENT' && (
          <SdpConsentManagerView
            agreements={moduleState.consentAgreements}
            devices={moduleState.devices}
            onRevokeConsent={handleRevokeConsent}
            onUpdatePermissionLevel={handleToggleLocationPermission}
          />
        )}

        {activeSubTab === 'LOCATION' && (
          <SdpLocationMapView
            devices={moduleState.devices}
            locationHistory={moduleState.locationHistory}
            onToggleLocationPermission={handleToggleLocationPermission}
            onPauseLocation={handlePauseLocation}
            onRevokeLocation={(devId) => handleToggleLocationPermission(devId, false)}
            onDeleteLocationHistory={handleDeleteLocationHistory}
            onUpdateRetentionPolicy={handleUpdateRetentionPolicy}
          />
        )}

        {activeSubTab === 'PRESENCE' && (
          <SdpDevicePresenceEngineView
            devices={moduleState.devices}
            onTriggerHeartbeatCheck={handleRefreshHeartbeats}
            isPolling={isRefreshing}
          />
        )}

        {activeSubTab === 'CHILD_APPS' && (
          <SdpChildAppMonitorView
            devices={moduleState.devices}
            onSyncChildApp={(devId) => handleRefreshHeartbeats()}
          />
        )}

        {activeSubTab === 'COMMUNICATION' && (
          <SdpParentChildCommView
            dispatches={moduleState.dispatches}
            devices={moduleState.devices}
            onOpenDispatchModal={() => setIsDispatchModalOpen(true)}
            onRetryDispatch={(id) => handleRefreshHeartbeats()}
          />
        )}
      </div>

      {/* 4. Global Interactive Modals */}
      <SdpRegisterModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onRegisterDevice={handleRegisterDevice}
      />

      <SdpDispatchModal
        isOpen={isDispatchModalOpen}
        onClose={() => setIsDispatchModalOpen(false)}
        devices={moduleState.devices}
        onDispatch={handleDispatchCommand}
      />

      <SdpExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        moduleState={moduleState}
        devices={moduleState.devices}
      />
    </div>
  );
};
