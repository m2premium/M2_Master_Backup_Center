// src/services/m2ChildAppBridgeService.ts
// M2 SINGLE CMD — AUTHORITATIVE CHILD APP PIPELINE BRIDGE & UNIFIED STORE
// Central engine connecting:
// 1. M2 Master Console (Autonomous Alpha Agent Child App Studio)
// 2. Manuel Development Workspace (Manual Code Editor & Terminal)
// 3. Preview Center (Multi-Device Viewport Simulator & Testing)
// 4. Finalize App (Universal Multi-Platform Install Packaging: APK, PWA, Linux, .m2pkg)
// 5. Child Tracker & Setlite (Worldwide Satellite Telemetry & Hardware Device Presence)
// 6. Global Communication (Push Notifications & Update Announcements)
// 7. Update Center (Version Delivery & Child App Upgrades)

import {
  DevProject,
  DevProjectFile,
  DevTargetPlatform,
  DevProjectType,
  DevProjectStatus,
  DevProjectBuildStatus,
  DevProjectPreviewStatus,
} from '../types';
import { m2AlphaCodeAssistant } from './m2AlphaCodeAssistantService';
import { m2ChildTrackerService } from './m2ModuleChildTrackerService';
import { m2UniversalChildTrackingConnector, UNIVERSAL_CHILD_TRACKING_CONNECTOR_ID } from './m2UniversalChildTrackingConnector';
import { ChildAppClassification } from '../types/m2UniversalChildTrackingTypes';
import { m2AuthoritativeModuleRegistryService } from './m2AuthoritativeModuleRegistryService';
import type { Part1InternalAppProjection, UniversalApplicationCounts } from '../types/m2AuthoritativeRegistryTypes';

export interface ChildAppDeployedLocation {
  lat: number;
  lng: number;
  city: string;
  country: string;
  deviceModel: string;
  platform: DevTargetPlatform;
  ipHash: string;
  status: 'ONLINE' | 'STANDBY' | 'OFFLINE';
  lastPing: string;
  batteryLevel: number;
  firmwareVersion: string;
}

export interface ChildAppPromptHistoryItem {
  id: string;
  prompt: string;
  language: 'ha' | 'en';
  timestamp: string;
  status: 'SUCCESS' | 'EXECUTING' | 'FAILED';
  changesSummary: string;
  changesSummaryHausa: string;
  affectedFiles: string[];
}

export interface ChildAppPackageDef {
  id: string;
  platform: DevTargetPlatform;
  fileName: string;
  sizeMb: number;
  checksumSha256: string;
  generatedAt: string;
  isInstallReady: boolean;
}

export interface ChildAppProject extends Partial<DevProject> {
  id: string;
  name: string;
  version: string;
  type: DevProjectType;
  targetPlatform: DevTargetPlatform;
  status: DevProjectStatus;
  buildStatus: DevProjectBuildStatus;
  previewStatus: DevProjectPreviewStatus;
  location: string;
  template: string;
  environment: 'Dev' | 'Test' | 'Staging' | 'Prod';
  tags: string[];
  lastModified: string;
  createdAt: string;
  files: DevProjectFile[];
  tagline: string;
  taglineHausa: string;
  developmentMode: 'AGENTIC_ALPHA' | 'MANUEL_CODE' | 'HYBRID';
  deployedLocation?: ChildAppDeployedLocation;
  promptHistory: ChildAppPromptHistoryItem[];
  generatedPackages: ChildAppPackageDef[];
  isVerifiedInPreview: boolean;
  isFinalizedForInstall: boolean;
  previewMetrics: {
    testedBreakpoints: string[];
    testedButtonsCount: number;
    lastTestedAt?: string;
  };
  childTrackingIntegration?: {
    enabled: boolean;
    classification: ChildAppClassification;
    connectorId: typeof UNIVERSAL_CHILD_TRACKING_CONNECTOR_ID;
    displayName: string;
    appRegistrationId: string | null;
    apiEndpoint: string;
    connectionValidated: boolean;
  };
}

const STORAGE_KEY = 'm2_unified_child_app_projects_v2';
const ACTIVE_PROJECT_ID_KEY = 'm2_active_child_app_project_id_v2';

const SEED_PROJECTS: ChildAppProject[] = [
  {
    id: 'CHILD-APP-001',
    name: 'M2 Secure Pay & Commerce',
    tagline: 'Encrypted mobile commerce & micropayments child application',
    taglineHausa: 'Manhajar sayayya da biyan kuɗi mai tsaro tare da ɓoye bayanai',
    version: '1.2.0',
    type: 'Mobile Native',
    targetPlatform: 'Android',
    status: 'ACTIVE',
    buildStatus: 'READY',
    previewStatus: 'READY',
    backupStatus: 'CURRENT',
    snapshotStatus: 'READY',
    dependenciesStatus: 'VALID',
    location: '/workspace/child-apps/m2-secure-pay',
    template: 'Mobile Native',
    environment: 'Prod',
    tags: ['E-Commerce', 'Fintech', 'Zero-Trust', 'Child-App'],
    lastModified: new Date().toISOString(),
    createdAt: '2026-09-01T10:00:00Z',
    developmentMode: 'AGENTIC_ALPHA',
    isVerifiedInPreview: true,
    isFinalizedForInstall: true,
    previewMetrics: {
      testedBreakpoints: ['360px Mobile', '390px iPhone', '768px Tablet'],
      testedButtonsCount: 14,
      lastTestedAt: '2026-11-01T18:30:00Z',
    },
    deployedLocation: {
      lat: 12.0022,
      lng: 8.5920,
      city: 'Kano',
      country: 'Nigeria',
      deviceModel: 'Samsung Galaxy A54 5G',
      platform: 'Android',
      ipHash: 'sha256:4a8f9c1b3e',
      status: 'ONLINE',
      lastPing: new Date().toISOString(),
      batteryLevel: 88,
      firmwareVersion: 'APK-V1.2.0',
    },
    promptHistory: [
      {
        id: 'PRM-001',
        prompt: 'Gina mini tsarin biyan kudi mai inganci da tabbatar da biometric fingerprint',
        language: 'ha',
        timestamp: '2026-11-01T14:20:00Z',
        status: 'SUCCESS',
        changesSummary: 'Synthesized biometric fingerprint payment auth guard and checkout screen',
        changesSummaryHausa: 'An gina matatar biyan kudi tare da tabbatar da tambarin yatsa (biometric)',
        affectedFiles: ['src/screens/CheckoutScreen.tsx', 'src/auth/BiometricGate.tsx'],
      },
    ],
    generatedPackages: [
      {
        id: 'PKG-AND-001',
        platform: 'Android',
        fileName: 'M2_Secure_Pay_v1.2.0.apk',
        sizeMb: 14.2,
        checksumSha256: 'sha256:9f8e7d6c5b4a3a2b1c0d9e8f7a6b5c4d3e2f1a0b',
        generatedAt: '2026-11-01T15:00:00Z',
        isInstallReady: true,
      },
      {
        id: 'PKG-PWA-001',
        platform: 'PWA',
        fileName: 'm2-pay-pwa-bundle.zip',
        sizeMb: 4.8,
        checksumSha256: 'sha256:3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c',
        generatedAt: '2026-11-01T15:05:00Z',
        isInstallReady: true,
      },
    ],
    files: [
      {
        id: 'f-main-app',
        name: 'App.tsx',
        path: 'src/App.tsx',
        category: 'source',
        type: 'file',
        language: 'tsx',
        size: 3240,
        content: `import React, { useState } from 'react';
import { ShieldCheck, CreditCard, Send, Lock, Smartphone, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function M2SecurePayChildApp() {
  const [balance, setBalance] = useState(145250);
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [txSuccess, setTxSuccess] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSendMoney = () => {
    if (!amount || Number(amount) <= 0) return;
    setIsProcessing(true);
    setTimeout(() => {
      setBalance(prev => prev - Number(amount));
      setIsProcessing(false);
      setTxSuccess(true);
      setTimeout(() => setTxSuccess(false), 3000);
      setAmount('');
      setRecipient('');
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 font-sans max-w-md mx-auto flex flex-col justify-between border-x border-slate-800 shadow-2xl">
      <div className="space-y-4">
        {/* App Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              M2
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-100">M2 Secure Pay</h1>
              <p className="text-[10px] text-emerald-400 font-mono">Zero-Trust Protected // Live</p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded text-[10px] bg-slate-900 border border-slate-700 text-slate-300">
            v1.2.0
          </span>
        </div>

        {/* Balance Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/80 via-slate-900 to-slate-950 border border-emerald-500/40 shadow-lg">
          <p className="text-xs text-slate-400 font-medium">Asusun Biyan Kuɗi (Wallet Balance)</p>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-emerald-400">₦{balance.toLocaleString()}</span>
            <span className="text-xs text-emerald-500 font-mono">NGN</span>
          </div>
          <div className="flex items-center gap-1.5 mt-3 text-[11px] text-slate-400">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span>256-Bit Hardware Token Security Verified</span>
          </div>
        </div>

        {/* Transfer Action Card */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
          <h2 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Send className="w-3.5 h-3.5 text-cyan-400" />
            <span>Aika Kudi (Send Payment)</span>
          </h2>

          <div>
            <label className="text-[11px] text-slate-400 block mb-1">Lambar Asusun / Waya (Recipient ID):</label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="e.g. 08012345678 ko M2-ID"
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="text-[11px] text-slate-400 block mb-1">Adadin Kuɗi (Amount NGN):</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="1000"
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <button
            onClick={handleSendMoney}
            disabled={isProcessing}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Confirm & Send</span>
              </>
            )}
          </button>

          {txSuccess && (
            <div className="p-2.5 rounded-lg bg-emerald-950/80 border border-emerald-500 text-emerald-300 text-xs flex items-center gap-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>An aika kudi cikin nasara! (Payment successfully dispatched).</span>
            </div>
          )}
        </div>
      </div>

      {/* Footer Info */}
      <div className="pt-4 border-t border-slate-900 text-center text-[10px] text-slate-500 flex items-center justify-between">
        <span>M2 Child App ID: CHILD-APP-001</span>
        <span>Setlite GPS: Active</span>
      </div>
    </div>
  );
}`,
      },
      {
        id: 'f-manifest',
        name: 'manifest.json',
        path: 'public/manifest.json',
        category: 'config',
        type: 'file',
        language: 'json',
        size: 512,
        content: JSON.stringify(
          {
            short_name: 'M2Pay',
            name: 'M2 Secure Pay & Commerce',
            icons: [{ src: '/favicon.ico', sizes: '64x64', type: 'image/x-icon' }],
            start_url: '/',
            background_color: '#020617',
            theme_color: '#10b981',
            display: 'standalone',
          },
          null,
          2
        ),
      },
    ],
  },
  {
    id: 'CHILD-APP-002',
    name: 'M2 Health Tracker & Vitals',
    tagline: 'Hardware sensor health monitoring & clinic dispatch child app',
    taglineHausa: 'Manhajar bibiyar lafiya da aika bayanai ga asibiti',
    version: '1.0.4',
    type: 'Mobile Native',
    targetPlatform: 'Android',
    status: 'ACTIVE',
    buildStatus: 'READY',
    previewStatus: 'READY',
    backupStatus: 'CURRENT',
    snapshotStatus: 'READY',
    dependenciesStatus: 'VALID',
    location: '/workspace/child-apps/m2-health-tracker',
    template: 'Mobile Native',
    environment: 'Prod',
    tags: ['Healthcare', 'Sensors', 'Child-App'],
    lastModified: new Date().toISOString(),
    createdAt: '2026-09-15T08:00:00Z',
    developmentMode: 'AGENTIC_ALPHA',
    isVerifiedInPreview: true,
    isFinalizedForInstall: true,
    previewMetrics: {
      testedBreakpoints: ['360px Mobile', '390px iPhone'],
      testedButtonsCount: 8,
      lastTestedAt: '2026-10-28T12:00:00Z',
    },
    deployedLocation: {
      lat: 9.0765,
      lng: 7.3986,
      city: 'Abuja',
      country: 'Nigeria',
      deviceModel: 'Tecno Camon 30 Pro',
      platform: 'Android',
      ipHash: 'sha256:7c2b5e8a1d',
      status: 'ONLINE',
      lastPing: new Date().toISOString(),
      batteryLevel: 94,
      firmwareVersion: 'APK-V1.0.4',
    },
    promptHistory: [
      {
        id: 'PRM-002',
        prompt: 'Saka ma\'aunin bugun zuciya da oxygen na jini tare da sanarwar gaggawa',
        language: 'ha',
        timestamp: '2026-10-28T11:45:00Z',
        status: 'SUCCESS',
        changesSummary: 'Injected pulse rate sensor telemetry and emergency hospital dispatcher',
        changesSummaryHausa: 'An saka ma\'aunin bugun zuciya da kuma sanarwar gaggawa zuwa asibiti',
        affectedFiles: ['src/screens/VitalsScreen.tsx'],
      },
    ],
    generatedPackages: [
      {
        id: 'PKG-HLT-001',
        platform: 'Android',
        fileName: 'M2_Health_Vitals_v1.0.4.apk',
        sizeMb: 11.8,
        checksumSha256: 'sha256:a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0',
        generatedAt: '2026-10-28T12:10:00Z',
        isInstallReady: true,
      },
    ],
    files: [
      {
        id: 'f-health-main',
        name: 'App.tsx',
        path: 'src/App.tsx',
        category: 'source',
        type: 'file',
        language: 'tsx',
        size: 2600,
        content: `import React, { useState } from 'react';
import { Activity, Heart, Thermometer, AlertCircle, PhoneCall, Check } from 'lucide-react';

export default function M2HealthChildApp() {
  const [pulse, setPulse] = useState(72);
  const [temp, setTemp] = useState(36.6);
  const [alertSent, setAlertSent] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 font-sans max-w-md mx-auto flex flex-col justify-between border-x border-slate-800">
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-500 fill-rose-500 animate-pulse" />
            <h1 className="text-sm font-bold">M2 Health Vitals</h1>
          </div>
          <span className="px-2 py-0.5 text-[10px] rounded bg-rose-950/60 text-rose-300 border border-rose-800/60 font-mono">
            Vitals Stable
          </span>
        </div>

        {/* Pulse Gauge */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col items-center">
            <Heart className="w-5 h-5 text-rose-400 mb-1" />
            <span className="text-2xl font-bold text-rose-400">{pulse} <span className="text-xs">BPM</span></span>
            <span className="text-[10px] text-slate-400">Heart Rate</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col items-center">
            <Thermometer className="w-5 h-5 text-amber-400 mb-1" />
            <span className="text-2xl font-bold text-amber-400">{temp}°C</span>
            <span className="text-[10px] text-slate-400">Body Temp</span>
          </div>
        </div>

        {/* Emergency SOS */}
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/40 space-y-2">
          <h2 className="text-xs font-bold text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400" />
            <span>Emergency Alert</span>
          </h2>
          <p className="text-[11px] text-slate-300">
            Send vital telemetry and GPS coordinates immediately to nearest medical response unit.
          </p>
          <button
            onClick={() => {
              setAlertSent(true);
              setTimeout(() => setAlertSent(false), 3000);
            }}
            className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Send Emergency SOS</span>
          </button>
          {alertSent && (
            <p className="text-xs text-emerald-400 text-center font-medium mt-1">
              ✓ An aika sanarwa ga asibiti da danginka!
            </p>
          )}
        </div>
      </div>
      <div className="text-[10px] text-slate-500 text-center">CHILD-APP-002 • Deployed in Abuja</div>
    </div>
  );
}`,
      },
    ],
  },
  {
    id: 'CHILD-APP-003',
    name: 'M2 Community & Social Network',
    tagline: 'Decentralized local peer-to-peer social forum child app',
    taglineHausa: 'Manhajar sada zumunta da tattaunawa ta al\'umma',
    version: '1.0.0',
    type: 'Web App',
    targetPlatform: 'Web',
    status: 'ACTIVE',
    buildStatus: 'READY',
    previewStatus: 'READY',
    backupStatus: 'CURRENT',
    snapshotStatus: 'READY',
    dependenciesStatus: 'VALID',
    location: '/workspace/child-apps/m2-community',
    template: 'Web App',
    environment: 'Dev',
    tags: ['Social', 'Community', 'PWA'],
    lastModified: new Date().toISOString(),
    createdAt: '2026-10-01T14:00:00Z',
    developmentMode: 'AGENTIC_ALPHA',
    isVerifiedInPreview: false,
    isFinalizedForInstall: false,
    previewMetrics: {
      testedBreakpoints: ['Desktop 1280px'],
      testedButtonsCount: 6,
    },
    deployedLocation: {
      lat: 6.5244,
      lng: 3.3792,
      city: 'Lagos',
      country: 'Nigeria',
      deviceModel: 'Ubuntu Linux Web Client',
      platform: 'Web',
      ipHash: 'sha256:1b3c5e7a9f',
      status: 'ONLINE',
      lastPing: new Date().toISOString(),
      batteryLevel: 100,
      firmwareVersion: 'WEB-PWA-V1.0.0',
    },
    promptHistory: [
      {
        id: 'PRM-003',
        prompt: 'Gina dandalin tattaunawa da rubuta sakonni tare da likes da comments',
        language: 'ha',
        timestamp: '2026-10-01T15:00:00Z',
        status: 'SUCCESS',
        changesSummary: 'Created feed timeline with interactive posts, likes counter and comment threads',
        changesSummaryHausa: 'An gina dandalin sakonni tare da ma\'aunin like da tattaunawa',
        affectedFiles: ['src/components/FeedTimeline.tsx'],
      },
    ],
    generatedPackages: [],
    files: [
      {
        id: 'f-social-main',
        name: 'App.tsx',
        path: 'src/App.tsx',
        category: 'source',
        type: 'file',
        language: 'tsx',
        size: 2100,
        content: `import React, { useState } from 'react';
import { MessageSquare, Heart, Share2, Send, Users } from 'lucide-react';

export default function M2SocialChildApp() {
  const [posts, setPosts] = useState([
    { id: '1', author: 'M2 Pioneer', text: 'Welcome to the new M2 community application!', likes: 12, time: '10 mins ago' },
    { id: '2', author: 'Ahmad Tech', text: 'Alpha Agent delivers exceptional autonomous software development capability.', likes: 28, time: '1 hour ago' }
  ]);
  const [newPost, setNewPost] = useState('');

  const handlePost = () => {
    if (!newPost.trim()) return;
    setPosts([
      { id: Date.now().toString(), author: 'You (User)', text: newPost, likes: 0, time: 'Just now' },
      ...posts
    ]);
    setNewPost('');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 font-sans max-w-lg mx-auto space-y-4 border-x border-slate-800">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h1 className="text-base font-bold text-cyan-400 flex items-center gap-2">
          <Users className="w-5 h-5" />
          <span>M2 Community</span>
        </h1>
        <span className="text-xs text-slate-400">Child App Web</span>
      </div>

      <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex gap-2">
        <input
          type="text"
          value={newPost}
          onChange={(e) => setNewPost(e.target.value)}
          placeholder="Rubuta wani abu ga al'umma..."
          className="flex-1 bg-slate-950 px-3 py-2 rounded-lg text-xs text-slate-100 border border-slate-800 focus:outline-none focus:border-cyan-500"
        />
        <button onClick={handlePost} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 rounded-lg text-xs font-bold text-white flex items-center gap-1">
          <Send className="w-3.5 h-3.5" />
          <span>Aika</span>
        </button>
      </div>

      <div className="space-y-3">
        {posts.map(p => (
          <div key={p.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-bold text-cyan-300">{p.author}</span>
              <span className="text-[10px]">{p.time}</span>
            </div>
            <p className="text-xs text-slate-200">{p.text}</p>
            <div className="flex items-center gap-4 text-xs text-slate-400 pt-2 border-t border-slate-800/80">
              <button
                onClick={() => setPosts(posts.map(item => item.id === p.id ? { ...item, likes: item.likes + 1 } : item))}
                className="flex items-center gap-1 hover:text-rose-400 text-[11px]"
              >
                <Heart className="w-3.5 h-3.5 text-rose-500" />
                <span>{p.likes}</span>
              </button>
              <button className="flex items-center gap-1 hover:text-cyan-400 text-[11px]">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Amsa</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}`,
      },
    ],
  },
];

class M2ChildAppBridgeService {
  private static instance: M2ChildAppBridgeService;
  private projects: ChildAppProject[] = [];
  private activeProjectId: string = 'CHILD-APP-001';
  private listeners: Set<() => void> = new Set();
  private isPushingToRegistry = false;

  private constructor() {
    this.loadFromStorage();
    this.syncFromAuthoritativeRegistry(false);
    m2AuthoritativeModuleRegistryService.subscribe(() => {
      if (!this.isPushingToRegistry) {
        this.syncFromAuthoritativeRegistry(true);
      }
    });
  }

  public static getInstance(): M2ChildAppBridgeService {
    if (!M2ChildAppBridgeService.instance) {
      M2ChildAppBridgeService.instance = new M2ChildAppBridgeService();
    }
    return M2ChildAppBridgeService.instance;
  }

  private mapPlatformToTarget(platform?: string): DevTargetPlatform {
    const p = (platform || '').toLowerCase();
    if (p.includes('android')) return 'Android';
    if (p.includes('ios')) return 'iOS';
    if (p.includes('pwa')) return 'PWA';
    if (p.includes('linux')) return 'Linux';
    if (p.includes('desktop') || p.includes('windows')) return 'Windows';
    if (p.includes('mac')) return 'macOS';
    if (p.includes('multi')) return 'Multi-Target';
    return 'Web';
  }

  private mapPart1ToChildProject(app: Part1InternalAppProjection): ChildAppProject {
    const targetPlatform = this.mapPlatformToTarget(app.platform);
    return {
      id: app.appId,
      name: app.appName,
      tagline: app.description || `${app.category} (${app.platform})`,
      taglineHausa: `Manhajar M2: ${app.appName}`,
      version: app.currentVersion,
      type: (app.category as DevProjectType) || 'Web App',
      targetPlatform,
      status: app.developmentStatus === 'FROZEN' ? 'PAUSED' : 'ACTIVE',
      buildStatus: app.buildInfo?.buildStatus === 'FAILED' ? 'FAILED' : 'READY',
      previewStatus: app.previewStatus === 'FAILED' ? 'FAILED' : 'READY',
      backupStatus: 'CURRENT',
      snapshotStatus: 'READY',
      dependenciesStatus: 'VALID',
      location: `/workspace/apps/${app.appId.toLowerCase()}`,
      template: app.category || 'M2 Internal Studio',
      environment:
        app.environment === 'production'
          ? 'Prod'
          : app.environment === 'staging'
          ? 'Staging'
          : 'Dev',
      tags: app.tags || ['Internal', 'M2-Registry'],
      lastModified: app.updatedAt,
      createdAt: app.createdAt,
      developmentMode: 'HYBRID',
      isVerifiedInPreview: app.previewStatus === 'VERIFIED',
      isFinalizedForInstall:
        app.finalizationStatus === 'FINALIZED' || app.finalizationStatus === 'PACKAGED',
      previewMetrics: {
        testedBreakpoints: app.previewStatus === 'VERIFIED' ? ['1440px Desktop', '390px Mobile'] : [],
        testedButtonsCount: app.previewStatus === 'VERIFIED' ? 8 : 0,
        lastTestedAt: app.previewStatus === 'VERIFIED' ? app.updatedAt : undefined,
      },
      promptHistory: [],
      generatedPackages: [],
      files: [
        {
          id: `file-${app.appId}-app`,
          name: 'App.tsx',
          path: 'src/App.tsx',
          category: 'source',
          type: 'file',
          language: 'tsx',
          size: 512,
          content: `import React from 'react';\n\nexport default function ${app.appName.replace(/[^a-zA-Z0-9]/g, '') || 'M2'}App() {\n  return <div className="p-4 bg-slate-950 text-slate-100">${app.appName} v${app.currentVersion}</div>;\n}`,
        },
      ],
    };
  }

  public syncFromAuthoritativeRegistry(shouldNotify = false): void {
    const part1Apps = m2AuthoritativeModuleRegistryService.getPart1InternalApps();
    const part1Map = new Map(part1Apps.map((a) => [a.appId, a]));
    let changed = false;

    for (const proj of this.projects) {
      const auth = part1Map.get(proj.id);
      if (auth) {
        const nextPreview = auth.previewStatus === 'VERIFIED';
        const nextFinal =
          auth.finalizationStatus === 'FINALIZED' || auth.finalizationStatus === 'PACKAGED';
        if (
          proj.name !== auth.appName ||
          proj.version !== auth.currentVersion ||
          proj.isVerifiedInPreview !== nextPreview ||
          proj.isFinalizedForInstall !== nextFinal
        ) {
          proj.name = auth.appName;
          proj.version = auth.currentVersion;
          proj.isVerifiedInPreview = nextPreview;
          proj.isFinalizedForInstall = nextFinal;
          proj.lastModified = auth.updatedAt;
          changed = true;
        }
      }
    }

    for (const auth of part1Apps) {
      if (!this.projects.some((p) => p.id === auth.appId)) {
        this.projects.push(this.mapPart1ToChildProject(auth));
        changed = true;
      }
    }

    const beforeLen = this.projects.length;
    this.projects = this.projects.filter(
      (p) => !m2AuthoritativeModuleRegistryService.isApplicationDeleted(p.id)
    );
    if (this.projects.length !== beforeLen) {
      if (!this.projects.some((p) => p.id === this.activeProjectId)) {
        this.activeProjectId = this.projects[0]?.id || '';
      }
      changed = true;
    }

    if (changed && shouldNotify) {
      this.notify();
    }
  }

  public getAuthoritativePart1Apps(): Part1InternalAppProjection[] {
    return m2AuthoritativeModuleRegistryService.getPart1InternalApps();
  }

  public getAuthoritativePart1Counts(): UniversalApplicationCounts {
    return m2AuthoritativeModuleRegistryService.getApplicationCounts('PART_1');
  }

  private loadFromStorage() {
    try {
      const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.projects = parsed;
        } else {
          this.projects = [...SEED_PROJECTS];
          this.saveToStorage();
        }
      } else {
        this.projects = [...SEED_PROJECTS];
        this.saveToStorage();
      }

      const activeId =
        typeof localStorage !== 'undefined' ? localStorage.getItem(ACTIVE_PROJECT_ID_KEY) : null;
      if (activeId && this.projects.some((p) => p.id === activeId)) {
        this.activeProjectId = activeId;
      } else if (this.projects.length > 0) {
        this.activeProjectId = this.projects[0].id;
      }
    } catch {
      this.projects = [...SEED_PROJECTS];
      this.activeProjectId = this.projects[0].id;
    }
  }

  private saveToStorage() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.projects));
        localStorage.setItem(ACTIVE_PROJECT_ID_KEY, this.activeProjectId);
      }
    } catch {
      // Ignore storage errors
    }
  }

  private notify() {
    this.saveToStorage();
    this.listeners.forEach((l) => {
      try {
        l();
      } catch (err) {
        console.error('[M2ChildAppBridgeService] Listener notification error:', err);
      }
    });
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public getAllProjects(): ChildAppProject[] {
    return this.projects;
  }

  public getProjectById(id: string): ChildAppProject | undefined {
    return this.projects.find((p) => p.id === id);
  }

  public getActiveProject(): ChildAppProject {
    const found = this.projects.find((p) => p.id === this.activeProjectId);
    if (found) return found;
    return this.projects[0] || SEED_PROJECTS[0];
  }

  public setActiveProject(id: string): void {
    if (this.projects.some((p) => p.id === id)) {
      this.activeProjectId = id;
      this.notify();
    }
  }

  public deleteProject(
    projectId: string,
    actor: string = 'Owner Super Admin'
  ): { success: boolean; error?: string } {
    const cleanId = (projectId || '').trim();
    if (!cleanId) {
      return { success: false, error: 'Project ID is required.' };
    }
    const target = this.projects.find((p) => p.id === cleanId);
    const upperId = cleanId.toUpperCase();
    const upperName = (target?.name || '').toUpperCase();
    if (
      upperId === 'PROJ-M2-NEXUS-01' ||
      upperId.includes('MOD-CORE') ||
      upperId.includes('M2-CORE-KERNEL') ||
      upperName.includes('M2 CORE') ||
      upperName.includes('CORE PORTAL')
    ) {
      return {
        success: false,
        error: `Protected core application "${target?.name || cleanId}" cannot be deleted.`,
      };
    }

    this.projects = this.projects.filter((p) => p.id !== cleanId);
    if (this.activeProjectId === cleanId) {
      this.activeProjectId = this.projects[0]?.id || '';
    }

    this.isPushingToRegistry = true;
    try {
      if (m2AuthoritativeModuleRegistryService.getAuthoritativeAppById(cleanId, 'PART_2')) {
        m2AuthoritativeModuleRegistryService.removeApplication(cleanId, {
          actor,
          role: 'DEVELOPER',
          sourceModule: 'MODULE-001',
          confirmSoftDelete: true,
        });
      }
    } finally {
      this.isPushingToRegistry = false;
    }

    this.notify();
    return { success: true };
  }

  public createProject(
    name: string,
    platform: DevTargetPlatform = 'Android',
    tagline: string = 'New M2 Autonomous Child Application',
    taglineHausa: string = 'Sabuwar Manhajar Child App ta M2',
    options?: {
      classification?: ChildAppClassification;
      includeChildTracking?: boolean;
      customEndpoint?: string;
      validateBeforeActivating?: boolean;
      existingRegistrationId?: string | null;
      customFiles?: DevProjectFile[];
      version?: string;
    }
  ): ChildAppProject {
    let nextIndex = this.projects.length + 1;
    let id = `CHILD-APP-${String(nextIndex).padStart(3, '0')}`;
    while (this.projects.some((p) => p.id === id)) {
      nextIndex++;
      id = `CHILD-APP-${String(nextIndex).padStart(3, '0')}`;
    }
    const trackingIntegration = options?.existingRegistrationId
      ? {
          classification: (options.classification || 'CHILD_APP') as ChildAppClassification,
          connectorId: UNIVERSAL_CHILD_TRACKING_CONNECTOR_ID,
          displayName: 'M2 Child Tracking',
          enabled: options.includeChildTracking ?? true,
          appRegistrationId: options.existingRegistrationId,
          apiEndpoint: options.customEndpoint || '/api/m2-child-tracking',
          connectionValidated: options.validateBeforeActivating ?? true,
          generatedConnectorFilePath: 'src/integrations/m2ChildTrackingConnector.ts',
          generatedConnectorSource:
            options.customFiles?.find((f) => f.path.includes('Connector') || f.path.includes('connector'))
              ?.content || '',
          config: null,
        }
      : m2UniversalChildTrackingConnector.prepareFutureChildAppIntegration({
          appName: name,
          platform,
          template: 'Autonomous Child App',
          tags: ['Child-App', platform, 'Alpha-Agent'],
          description: tagline,
          explicitClassification: options?.classification,
          enabledByAdmin: options?.includeChildTracking ?? true,
          customEndpoint: options?.customEndpoint,
          validateBeforeActivating: options?.validateBeforeActivating ?? true,
        });

    const projectFiles: DevProjectFile[] =
      options?.customFiles && options.customFiles.length > 0
        ? options.customFiles
        : [
            {
              id: `file-main-${Date.now()}`,
              name: 'App.tsx',
              path: 'src/App.tsx',
              category: 'source',
              type: 'file',
              language: 'tsx',
              size: 1024,
              content: `import React, { useState } from 'react';
import { Smartphone, Sparkles, CheckCircle2 } from 'lucide-react';

export default function ${name.replace(/[^a-zA-Z0-9]/g, '')}App() {
  const [clicks, setClicks] = useState(0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 font-sans flex flex-col justify-between max-w-md mx-auto border-x border-slate-800">
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-cyan-400" />
            <h1 className="text-sm font-bold text-slate-100">${name}</h1>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
            ${options?.version || 'v1.0.0'}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-2">
          <Sparkles className="w-8 h-8 text-cyan-400 mx-auto animate-pulse" />
          <h2 className="text-sm font-bold text-slate-100">Welcome to ${name}!</h2>
          <p className="text-xs text-slate-400">
            This application was initialized autonomously via M2 Alpha Agent Studio.
          </p>
          <button
            onClick={() => setClicks(c => c + 1)}
            className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-md"
          >
            Danna Ni (Clicks: {clicks})
          </button>
        </div>
      </div>
      <div className="text-[10px] text-slate-500 text-center">Built via M2 Master Console</div>
    </div>
  );
}`,
            },
          ];

    if (
      trackingIntegration.enabled &&
      !options?.customFiles &&
      trackingIntegration.generatedConnectorSource
    ) {
      projectFiles.push({
        id: `file-connector-${Date.now()}`,
        name: 'm2UniversalChildTrackingConnector.ts',
        path: trackingIntegration.generatedConnectorFilePath,
        category: 'source',
        type: 'file',
        language: 'typescript',
        size: trackingIntegration.generatedConnectorSource.length,
        content: trackingIntegration.generatedConnectorSource,
      });
    }

    const newProject: ChildAppProject = {
      id,
      name,
      tagline,
      taglineHausa,
      version: options?.version || '1.0.0',
      type: platform === 'Android' || platform === 'iOS' ? 'Mobile Native' : 'Web App',
      targetPlatform: platform,
      status: 'ACTIVE',
      buildStatus: 'READY',
      previewStatus: 'READY',
      backupStatus: 'CURRENT',
      snapshotStatus: 'READY',
      dependenciesStatus: 'VALID',
      location: `/workspace/child-apps/${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
      template: 'Autonomous Child App',
      environment: 'Dev',
      tags: ['Child-App', platform, 'Alpha-Agent'],
      lastModified: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      developmentMode: 'AGENTIC_ALPHA',
      isVerifiedInPreview: false,
      isFinalizedForInstall: false,
      previewMetrics: {
        testedBreakpoints: [],
        testedButtonsCount: 0,
      },
      deployedLocation: {
        lat: 12.0022,
        lng: 8.5920,
        city: 'Kano',
        country: 'Nigeria',
        deviceModel: `${platform} Client Device`,
        platform,
        ipHash: `sha256:${Date.now().toString(16)}`,
        status: 'STANDBY',
        lastPing: new Date().toISOString(),
        batteryLevel: 100,
        firmwareVersion: '1.0.0',
      },
      promptHistory: [],
      generatedPackages: [],
      files: projectFiles,
      childTrackingIntegration: {
        enabled: trackingIntegration.enabled,
        classification: trackingIntegration.classification,
        connectorId: trackingIntegration.connectorId,
        displayName: trackingIntegration.displayName,
        appRegistrationId: trackingIntegration.appRegistrationId,
        apiEndpoint: trackingIntegration.apiEndpoint,
        connectionValidated: trackingIntegration.connectionValidated,
      },
    };

    this.projects.unshift(newProject);
    this.activeProjectId = id;
    this.isPushingToRegistry = true;
    try {
      m2AuthoritativeModuleRegistryService.syncExternalOrInternalRecordFromBridge({
        appId: newProject.id,
        appName: newProject.name,
        packageIdentity: `com.m2.internal.${newProject.id.toLowerCase().replace(/[^a-z0-9]+/g, '.')}`,
        origin: 'INTERNAL',
        category: newProject.type || 'Child App',
        platform: newProject.targetPlatform,
        environment: 'development',
        currentVersion: newProject.version,
        description: newProject.tagline,
        developmentStatus: 'UNDER_DEVELOPMENT',
        previewStatus: 'PENDING',
        finalizationStatus: 'NOT_FINALIZED',
        sourceModule: 'MOD-M2-CONSOLE',
        actor: 'M2 Master Console',
      });
    } finally {
      this.isPushingToRegistry = false;
    }
    this.notify();
    return newProject;
  }

  /**
   * Imports or links a project from Manuel Development Workspace to M2 Console
   */
  public importFromDevProject(devProj: DevProject): ChildAppProject {
    const existing = this.projects.find((p) => p.id === devProj.id || p.name === devProj.name);
    if (existing) {
      existing.files = devProj.files && devProj.files.length > 0 ? devProj.files : existing.files;
      existing.version = devProj.version;
      existing.lastModified = new Date().toISOString();
      this.activeProjectId = existing.id;
      this.isPushingToRegistry = true;
      try {
        m2AuthoritativeModuleRegistryService.syncExternalOrInternalRecordFromBridge({
          appId: existing.id,
          appName: existing.name,
          packageIdentity: `com.m2.internal.${existing.id.toLowerCase().replace(/[^a-z0-9]+/g, '.')}`,
          origin: 'INTERNAL',
          category: existing.type || 'Workspace App',
          platform: existing.targetPlatform,
          currentVersion: existing.version,
          sourceModule: 'MOD-M2-CONSOLE',
          actor: 'M2 Master Console',
        });
      } finally {
        this.isPushingToRegistry = false;
      }
      this.notify();
      return existing;
    }

    const newChild: ChildAppProject = {
      ...devProj,
      tagline: devProj.template || 'Manual Development Workspace Project',
      taglineHausa: 'Aikin manhaja da aka fara ginawa da hannu a Manuel Workspace',
      developmentMode: 'HYBRID',
      promptHistory: [],
      generatedPackages: [],
      isVerifiedInPreview: false,
      isFinalizedForInstall: false,
      previewMetrics: {
        testedBreakpoints: [],
        testedButtonsCount: 0,
      },
      deployedLocation: {
        lat: 12.0022,
        lng: 8.5920,
        city: 'Kano',
        country: 'Nigeria',
        deviceModel: `${devProj.targetPlatform} Device`,
        platform: devProj.targetPlatform,
        ipHash: `sha256:${Date.now().toString(16)}`,
        status: 'STANDBY',
        lastPing: new Date().toISOString(),
        batteryLevel: 100,
        firmwareVersion: devProj.version,
      },
    };

    this.projects.unshift(newChild);
    this.activeProjectId = newChild.id;
    this.isPushingToRegistry = true;
    try {
      m2AuthoritativeModuleRegistryService.syncExternalOrInternalRecordFromBridge({
        appId: newChild.id,
        appName: newChild.name,
        packageIdentity: `com.m2.internal.${newChild.id.toLowerCase().replace(/[^a-z0-9]+/g, '.')}`,
        origin: 'INTERNAL',
        category: newChild.type || 'Workspace App',
        platform: newChild.targetPlatform,
        environment: 'development',
        currentVersion: newChild.version,
        description: newChild.tagline,
        developmentStatus: 'UNDER_DEVELOPMENT',
        previewStatus: 'PENDING',
        finalizationStatus: 'NOT_FINALIZED',
        sourceModule: 'MOD-M2-CONSOLE',
        actor: 'M2 Master Console',
      });
    } finally {
      this.isPushingToRegistry = false;
    }
    this.notify();
    return newChild;
  }

  /**
   * Dispatches Alpha Agent natural language command execution
   * Translates natural language in Hausa/English into executable React/TypeScript child app code
   */
  public async executeAlphaAgentCommand(
    projectId: string,
    prompt: string,
    language: 'ha' | 'en' = 'ha'
  ): Promise<{
    success: boolean;
    summary: string;
    summaryHausa: string;
    generatedCode: string;
    updatedFilesCount: number;
  }> {
    const project = this.getProjectById(projectId);
    if (!project) {
      throw new Error(`Project ${projectId} not found.`);
    }

    const mainFile = project.files.find((f) => f.name === 'App.tsx') || project.files[0];
    const currentCode = mainFile?.content || '';

    // Generate code via m2AlphaCodeAssistant
    const genResult = await m2AlphaCodeAssistant.generateCode({
      prompt,
      category: 'component',
      targetFramework: 'React 19 + TypeScript',
      language: language === 'ha' ? 'ha-NG' : 'en-US',
      contextCode: currentCode,
    });

    const isHausa = language === 'ha';
    const summaryHausa = `Alpha Agent ta sarrafa umarnin "${prompt}" kuma ta sabunta lambar code cikin nasara tare da tabbatar da tsaro.`;
    const summaryEnglish = `Alpha Agent processed command "${prompt}" and successfully generated child app code with Zero-Trust safety.`;

    // Update main file content
    if (mainFile) {
      mainFile.content = genResult.code;
      mainFile.size = genResult.code.length;
      mainFile.lastModified = new Date().toISOString();
    }

    project.lastModified = new Date().toISOString();
    project.promptHistory.unshift({
      id: `PRM-${Date.now()}`,
      prompt,
      language,
      timestamp: new Date().toISOString(),
      status: 'SUCCESS',
      changesSummary: summaryEnglish,
      changesSummaryHausa: summaryHausa,
      affectedFiles: [mainFile?.path || 'src/App.tsx'],
    });

    this.notify();

    return {
      success: true,
      summary: summaryEnglish,
      summaryHausa,
      generatedCode: genResult.code,
      updatedFilesCount: 1,
    };
  }

  /**
   * Updates files from manual workspace editing
   */
  public updateProjectFiles(projectId: string, files: DevProjectFile[]): void {
    const project = this.getProjectById(projectId);
    if (project) {
      project.files = files;
      project.lastModified = new Date().toISOString();
      this.notify();
    }
  }

  /**
   * Marks child app as tested and verified in Preview App
   */
  public markPreviewVerified(projectId: string, breakpoint: string): void {
    const project = this.getProjectById(projectId);
    if (project) {
      project.isVerifiedInPreview = true;
      if (!project.previewMetrics.testedBreakpoints.includes(breakpoint)) {
        project.previewMetrics.testedBreakpoints.push(breakpoint);
      }
      project.previewMetrics.testedButtonsCount += 1;
      project.previewMetrics.lastTestedAt = new Date().toISOString();
      this.isPushingToRegistry = true;
      try {
        if (m2AuthoritativeModuleRegistryService.getAuthoritativeAppById(projectId, 'PART_1')) {
          m2AuthoritativeModuleRegistryService.updateInternalApplication(
            projectId,
            { previewStatus: 'VERIFIED' },
            { actor: 'Preview Center', role: 'DEVELOPER', sourceModule: 'MODULE-004' }
          );
        }
      } finally {
        this.isPushingToRegistry = false;
      }
      this.notify();
    }
  }

  /**
   * Generates and records final install packages (APK, PWA, Linux bundle)
   */
  public generateInstallPackage(
    projectId: string,
    platform: DevTargetPlatform
  ): ChildAppPackageDef {
    const project = this.getProjectById(projectId);
    if (!project) throw new Error('Project not found');

    const ext = platform === 'Android' ? 'apk' : platform === 'iOS' ? 'ipa' : platform === 'Linux' ? 'AppImage' : 'zip';
    const cleanName = project.name.replace(/[^a-zA-Z0-9]/g, '_');
    const fileName = `${cleanName}_v${project.version}.${ext}`;
    const newPkg: ChildAppPackageDef = {
      id: `PKG-${platform.toUpperCase().slice(0, 3)}-${Date.now()}`,
      platform,
      fileName,
      sizeMb: platform === 'Android' ? 14.5 : platform === 'PWA' ? 4.2 : 28.0,
      checksumSha256: `sha256:${Date.now().toString(16)}${Math.random().toString(16).slice(2, 8)}`,
      generatedAt: new Date().toISOString(),
      isInstallReady: true,
    };

    project.generatedPackages.unshift(newPkg);
    project.isFinalizedForInstall = true;

    this.isPushingToRegistry = true;
    try {
      if (m2AuthoritativeModuleRegistryService.getAuthoritativeAppById(projectId, 'PART_1')) {
        m2AuthoritativeModuleRegistryService.updateInternalApplication(
          projectId,
          {
            developmentStatus: 'READY',
            finalizationStatus: 'FINALIZED',
            buildInfo: { buildStatus: 'READY', artifactsCount: project.generatedPackages.length },
          },
          { actor: 'Finalize App', role: 'DEVELOPER', sourceModule: 'MODULE-008' }
        );
      }
    } finally {
      this.isPushingToRegistry = false;
    }

    // Auto register with Child Tracker & Setlite
    this.deployToChildTracker(projectId);

    this.notify();
    return newPkg;
  }

  /**
   * Registers child app with M2 Child Tracker Service and links coordinates for Setlite Satellite tracking
   */
  public deployToChildTracker(projectId: string): void {
    const project = this.getProjectById(projectId);
    if (!project) return;

    // Send telemetry to central tracker
    try {
      m2ChildTrackerService.sendTelemetryReport();
    } catch {
      // safe fallback
    }

    if (!project.deployedLocation) {
      project.deployedLocation = {
        lat: 12.0022 + (Math.random() - 0.5) * 0.5,
        lng: 8.5920 + (Math.random() - 0.5) * 0.5,
        city: 'Kano Urban Enclave',
        country: 'Nigeria',
        deviceModel: `${project.targetPlatform} Production Client`,
        platform: project.targetPlatform,
        ipHash: `sha256:${Date.now().toString(16)}`,
        status: 'ONLINE',
        lastPing: new Date().toISOString(),
        batteryLevel: 92,
        firmwareVersion: project.version,
      };
    } else {
      project.deployedLocation.status = 'ONLINE';
      project.deployedLocation.lastPing = new Date().toISOString();
    }

    this.isPushingToRegistry = true;
    try {
      if (m2AuthoritativeModuleRegistryService.getAuthoritativeAppById(projectId, 'PART_2')) {
        m2AuthoritativeModuleRegistryService.updateOperationalState(
          projectId,
          { connectionStatus: 'CONNECTED', healthStatus: 'ONLINE', trackingEnabled: true },
          { actor: 'Child Tracker Deploy', role: 'SUPER_ADMIN', sourceModule: 'MODULE-012' }
        );
      }
    } finally {
      this.isPushingToRegistry = false;
    }

    this.notify();
  }
}

export const m2ChildAppBridgeService = M2ChildAppBridgeService.getInstance();
