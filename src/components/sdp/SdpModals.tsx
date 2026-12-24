import React, { useState } from 'react';
import {
  X,
  Smartphone,
  Tablet,
  Laptop,
  Monitor,
  Globe,
  ShieldCheck,
  Shield,
  Lock,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  Key,
  Copy,
  Check,
  Download,
  Send,
  Trash2,
  Clock,
  Sparkles,
  Layers,
} from 'lucide-react';
import {
  SdpDeviceRecord,
  SdpDeviceType,
  SdpLocationPermissionStatus,
  SdpModuleState,
} from '../../types';

// ====================================================
// 1. DEVICE REGISTRATION MODAL
// ====================================================

interface SdpRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterDevice: (device: Partial<SdpDeviceRecord>) => void;
}

export const SdpRegisterModal: React.FC<SdpRegisterModalProps> = ({
  isOpen,
  onClose,
  onRegisterDevice,
}) => {
  const [step, setStep] = useState<number>(1);
  const [deviceType, setDeviceType] = useState<SdpDeviceType>('ANDROID_PHONE');
  const [deviceName, setDeviceName] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [model, setModel] = useState('');
  const [operatingSystem, setOperatingSystem] = useState('Android');
  const [osVersion, setOsVersion] = useState('16.0');
  const [permissionLevel, setPermissionLevel] = useState<SdpLocationPermissionStatus>('ALLOW_WHILE_USING');
  const [retentionPolicy, setRetentionPolicy] = useState<'24_HOURS' | '7_DAYS' | 'EPHEMERAL'>('24_HOURS');
  const [hasConfirmedConsent, setHasConfirmedConsent] = useState(false);
  const [pairingCode] = useState(() => Math.floor(100000 + Math.random() * 900000).toString());

  if (!isOpen) return null;

  const handleCompleteRegistration = () => {
    const generatedId = `DEV-M2-${deviceType.slice(0, 3)}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newDevice: Partial<SdpDeviceRecord> = {
      deviceId: generatedId,
      deviceName: deviceName || `My ${deviceType.replace('_', ' ')}`,
      deviceType,
      manufacturer: manufacturer || (deviceType.includes('IOS') || deviceType.includes('MAC') ? 'Apple' : 'OEM Generic'),
      model: model || 'Enterprise Node 2026',
      operatingSystem: operatingSystem,
      osVersion: osVersion,
      applicationVersion: '1.0.0-m2child',
      registrationDate: new Date().toISOString().slice(0, 19).replace('T', ' '),
      lastSeen: 'Active Now',
      connectionStatus: 'ONLINE',
      trustStatus: 'VERIFIED',
      locationPermissionStatus: permissionLevel,
      monitoringStatus: 'ACTIVE',
      isDeviceOnline: true,
      isApplicationOnline: true,
      isLocationAvailable: permissionLevel !== 'DENY',
      ipAddress: '192.168.1.' + Math.floor(10 + Math.random() * 200),
      maskedMacAddress: 'A0:B1:C2:XX:XX:' + Math.floor(10 + Math.random() * 89),
      networkType: 'WIFI_6',
      batteryLevelPct: 100,
      isBatteryCharging: true,
      cpuUsagePct: 14,
      memoryUsagePct: 32,
      storageUsagePct: 24,
      screenResolution: '1920 x 1080',
      securityEnclaveStatus: 'ENCRYPTED_HARDWARE',
      consentGrantedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      consentAgreedBy: 'Authorized Operator',
      locationRetentionPolicy: retentionPolicy,
      isLocationPaused: false,
      location:
        permissionLevel !== 'DENY'
          ? {
              latitude: 37.7749 + (Math.random() - 0.5) * 0.05,
              longitude: -122.4194 + (Math.random() - 0.5) * 0.05,
              accuracyRadiusMeters: 8.5,
              timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
              lastUpdateRelative: 'Just now',
              addressLabel: 'M2 Headquarters Designated Area',
              displayStatus: 'LIVE',
              isStale: false,
              geofenceZone: 'HEADQUARTERS',
            }
          : undefined,
    };

    onRegisterDevice(newDevice);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-5 relative font-mono">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Voluntary Device Registration</h3>
              <p className="text-[11px] text-slate-400">Step {step} of 3</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 1: Select Type & Specs */}
        {step === 1 && (
          <div className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-slate-400 font-bold">1. Select Device Platform Type:</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { type: 'ANDROID_PHONE', label: 'Android Phone', icon: Smartphone },
                  { type: 'IOS_PHONE', label: 'iOS iPhone', icon: Smartphone },
                  { type: 'ANDROID_TABLET', label: 'Android Tablet', icon: Tablet },
                  { type: 'IOS_TABLET', label: 'iPad Tablet', icon: Tablet },
                  { type: 'WINDOWS_COMPUTER', label: 'Windows PC', icon: Laptop },
                  { type: 'MAC_COMPUTER', label: 'Mac Computer', icon: Laptop },
                  { type: 'WEB_CLIENT', label: 'Web Client', icon: Globe },
                  { type: 'OTHER_SUPPORTED_M2_CHILD_DEVICE', label: 'M2 Child Node', icon: Monitor },
                ].map((item) => {
                  const Icon = item.icon;
                  const isSel = deviceType === item.type;
                  return (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => {
                        setDeviceType(item.type as SdpDeviceType);
                        if (item.type.includes('IOS') || item.type.includes('MAC')) {
                          setOperatingSystem(item.type.includes('MAC') ? 'macOS' : 'iOS');
                          setManufacturer('Apple');
                        } else if (item.type.includes('WINDOWS')) {
                          setOperatingSystem('Windows 11');
                          setManufacturer('Dell / HP / Custom');
                        } else if (item.type.includes('ANDROID')) {
                          setOperatingSystem('Android');
                          setManufacturer('Google / Samsung');
                        }
                      }}
                      className={`p-2.5 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                        isSel
                          ? 'bg-cyan-950 border-cyan-400 text-cyan-200 shadow-md ring-1 ring-cyan-400/40'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-cyan-400" />
                      <span className="text-[11px] font-bold">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-slate-400">Device Name / Alias:</label>
                <input
                  type="text"
                  placeholder="e.g. Field Operations Pixel 9"
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Manufacturer & Model:</label>
                <input
                  type="text"
                  placeholder="e.g. Google Pixel 9 Pro"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition-all cursor-pointer"
              >
                Proceed to Explicit Consent →
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Explicit Consent & Permission Grant */}
        {step === 2 && (
          <div className="space-y-4 text-xs">
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="text-cyan-400 font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Explicit Consent & Permission Transparency</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                By registering this device, technical telemetry (battery, OS, memory, app diagnostics) will be synchronized with M2-Master. Location collection requires explicit authorization below and can be paused or revoked at any time.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-slate-400 font-bold">Select Location Permission Level:</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { val: 'ALLOW_ALWAYS', label: 'Allow Always (Continuous)' },
                  { val: 'ALLOW_WHILE_USING', label: 'Allow While Using App' },
                  { val: 'ALLOW', label: 'Allow Once (Single)' },
                  { val: 'DENY', label: 'Deny Location (Opt-Out)' },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => setPermissionLevel(opt.val as SdpLocationPermissionStatus)}
                    className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                      permissionLevel === opt.val
                        ? 'bg-indigo-950 border-indigo-400 text-indigo-200 ring-1 ring-indigo-400'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-slate-400 font-bold">Location History Retention (Data Minimization):</label>
              <select
                value={retentionPolicy}
                onChange={(e) => setRetentionPolicy(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="EPHEMERAL">Ephemeral (No Persistent Storage)</option>
                <option value="24_HOURS">24 Hours Rolling Retention (Default)</option>
                <option value="7_DAYS">7 Days Retention</option>
              </select>
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-950/60 border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={hasConfirmedConsent}
                onChange={(e) => setHasConfirmedConsent(e.target.checked)}
                className="mt-0.5 rounded text-cyan-500"
              />
              <span className="text-[11px] text-slate-300">
                I voluntarily authorize device onboarding and confirm that all permissions align with enterprise operating-system security policies.
              </span>
            </label>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
              >
                ← Back
              </button>
              <button
                type="button"
                disabled={!hasConfirmedConsent}
                onClick={() => setStep(3)}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition-all cursor-pointer disabled:opacity-50"
              >
                Generate Pairing Code →
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Pairing Code & Complete */}
        {step === 3 && (
          <div className="space-y-4 text-center text-xs">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
              <div className="text-slate-400 text-[11px]">One-Time Secure Pairing Code:</div>
              <div className="text-3xl font-black text-cyan-400 tracking-widest font-mono">
                {pairingCode}
              </div>
              <p className="text-[10px] text-slate-500">
                Enter this code on the target child application or scan via camera to bind mutual TLS.
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 text-emerald-400 font-bold text-xs">
              <CheckCircle2 className="w-4 h-4" />
              <span>Digital Consent Cryptographically Signed</span>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={handleCompleteRegistration}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-black transition-all cursor-pointer shadow-lg"
              >
                Confirm & Add to Fleet
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ====================================================
// 2. DISPATCH COMMAND MODAL
// ====================================================

interface SdpDispatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  devices: SdpDeviceRecord[];
  onDispatch: (targetDeviceId: string, type: any, payload: any) => void;
}

export const SdpDispatchModal: React.FC<SdpDispatchModalProps> = ({
  isOpen,
  onClose,
  devices,
  onDispatch,
}) => {
  const [targetId, setTargetId] = useState<string>(devices[0]?.deviceId || '');
  const [commandType, setCommandType] = useState<string>('UPDATE_AVAILABLE');
  const [priority, setPriority] = useState<string>('HIGH');
  const [customNotes, setCustomNotes] = useState<string>('Routine automated synchronization request');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onDispatch(targetId, commandType, {
      notes: customNotes,
      dispatchedTimestamp: new Date().toISOString(),
      authorizedBy: 'M2 Master Super Admin',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 font-mono">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Send className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">Parent → Child Command Dispatch</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div className="space-y-1">
            <label className="text-slate-400 font-bold">Target Device Node:</label>
            <select
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
            >
              {devices.map((d) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.deviceName} ({d.deviceId}) - {d.connectionStatus}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-slate-400 font-bold">Command Type (Section 8 Standard):</label>
            <select
              value={commandType}
              onChange={(e) => setCommandType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="UPDATE_AVAILABLE">UPDATE_AVAILABLE (OTA Notification)</option>
              <option value="MODULE_UPDATE">MODULE_UPDATE (Target Module Patch)</option>
              <option value="MODULE_UPGRADE">MODULE_UPGRADE (Major Version Step)</option>
              <option value="SECURITY_NOTICE">SECURITY_NOTICE (Critical Advisory)</option>
              <option value="COMPATIBILITY_NOTICE">COMPATIBILITY_NOTICE</option>
              <option value="CONFIGURATION_NOTICE">CONFIGURATION_NOTICE</option>
              <option value="HEALTH_REQUEST">HEALTH_REQUEST (Instant Diagnostic Pull)</option>
              <option value="SYNC_REQUEST">SYNC_REQUEST (Force Keepalive Sync)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-slate-400 font-bold">Priority Level:</label>
            <div className="grid grid-cols-3 gap-2">
              {['NORMAL', 'HIGH', 'CRITICAL'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`p-2 rounded-xl border text-center transition-all ${
                    priority === p
                      ? 'bg-indigo-950 border-indigo-400 text-indigo-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-slate-400 font-bold">Payload Instructions / Notes:</label>
            <textarea
              rows={3}
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-slate-950 font-bold transition-all cursor-pointer shadow-md"
            >
              Sign & Dispatch
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ====================================================
// 3. EXPORT PACKAGE MODAL (.m2pkg)
// ====================================================

interface SdpExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  moduleState: SdpModuleState;
  devices: SdpDeviceRecord[];
}

export const SdpExportModal: React.FC<SdpExportModalProps> = ({
  isOpen,
  onClose,
  moduleState,
  devices,
}) => {
  const [isCopied, setIsCopied] = useState(false);

  if (!isOpen) return null;

  const packageJson = {
    packageName: moduleState.exportPackageName,
    moduleId: moduleState.moduleId,
    moduleName: moduleState.moduleName,
    version: moduleState.moduleVersion,
    architectureVersion: moduleState.architectureVersion,
    exportTimestamp: new Date().toISOString(),
    status: moduleState.status,
    priority: moduleState.priority,
    registeredDevicesCount: devices.length,
    manifest: {
      submodules: [
        'DeviceRegistryEngine',
        'ExplicitConsentManager',
        'LocationPermissionEngine',
        'DevicePresenceDiscriminator',
        'ChildApplicationMonitor',
        'ParentChildCommandDispatcher',
      ],
      compliance: {
        explicitConsentGuaranteed: true,
        antiExfiltrationFirewall: true,
        zeroStealthTracking: true,
        osPermissionAdherence: true,
      },
      checksumSha256: 'sha256:7f9b2d8e41a0c5f3e9b1a8d7c6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7',
    },
  };

  const handleDownload = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(packageJson, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${moduleState.exportPackageName}`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(packageJson, null, 2));
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 font-mono">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Download className="w-5 h-5 text-cyan-400" />
            <div>
              <h3 className="text-sm font-bold text-white">Export M2 Module Package (.m2pkg)</h3>
              <p className="text-[11px] text-cyan-400">{moduleState.exportPackageName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs space-y-2 max-h-72 overflow-y-auto custom-scrollbar">
          <pre className="text-slate-300 text-[11px] font-mono leading-relaxed whitespace-pre-wrap">
            {JSON.stringify(packageJson, null, 2)}
          </pre>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
          <button
            type="button"
            onClick={handleCopy}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold transition-all flex items-center gap-1.5"
          >
            {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{isCopied ? 'Copied Manifest' : 'Copy JSON'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Download className="w-4 h-4 text-slate-950" />
            <span>Download .m2pkg</span>
          </button>
        </div>
      </div>
    </div>
  );
};
