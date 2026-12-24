/**
 * ============================================================================
 * UNIVERSAL M2 INSTALL APP & UPDATE CENTER SERVICE (M2-UNIVERSAL-INSTALL-023)
 * Single source of truth for:
 *  - Device & OS platform detection (Android / iPhone / iPad / Computer)
 *  - PWA install lifecycle (beforeinstallprompt, appinstalled, standalone)
 *  - Exact 8 install states
 *  - Authoritative update checks (reusing /api/updates/* & m2Semver.ts)
 *  - Manifest integrity verification & safe non-interrupting SW updates
 *  - Real native package availability status (no fake downloads)
 *  - Shared modal state across Header & Bottom Navigation
 * ============================================================================
 */

import { compareSemver, isUpgrade, isValidSemver } from '../utils/m2Semver';

export type DevicePlatform = 'android' | 'ios' | 'desktop';
export type DesktopOs = 'windows' | 'macos' | 'linux' | 'unknown';
export type DetectedBrowser = 'chrome' | 'edge' | 'safari' | 'firefox' | 'samsung' | 'opera' | 'unknown';

export type InstallState =
  | 'NOT_INSTALLED'
  | 'INSTALL_AVAILABLE'
  | 'INSTALLING'
  | 'INSTALLED'
  | 'UPDATE_AVAILABLE'
  | 'UP_TO_DATE'
  | 'INSTALLATION_FAILED'
  | 'PLATFORM_NOT_SUPPORTED';

export type NativePackageStatus = 'AVAILABLE' | 'NOT_CONFIGURED';

export interface PlatformPackageInfo {
  platform: DevicePlatform;
  packageType: 'APK' | 'IPA' | 'DESKTOP';
  label: string;
  status: NativePackageStatus;
  version: string | null;
  downloadUrl: string | null;
  missingRequirements: string[];
}

export interface UpdateManifestIntegrity {
  sha256Checksum: string;
  digitalSignature?: string;
  signatureVerified: boolean;
}

export interface AvailableAppUpdate {
  packageId: string;
  packageName: string;
  version: string;
  previousVersion?: string;
  releaseIdentifier?: string;
  platform?: 'all' | 'web' | 'pwa' | 'android' | 'ios' | 'desktop';
  summary: string;
  changelog: string[];
  integrity: UpdateManifestIntegrity;
  releasedAt?: string;
}

export interface AppInstallManifestResponse {
  success: boolean;
  appName: string;
  shortName: string;
  currentVersion: string;
  httpsRequired: boolean;
  iconUrl: string;
  pwa: {
    configured: boolean;
    manifestUrl: string;
    serviceWorkerUrl: string;
    display: string;
  };
  platforms: {
    android: PlatformPackageInfo;
    ios: PlatformPackageInfo;
    desktop: PlatformPackageInfo;
  };
  latestUpdate: AvailableAppUpdate | null;
}

export interface BottomNavIndicator {
  label: string;
  badgeText: string | null;
  tone: 'default' | 'update' | 'busy' | 'ok' | 'error';
  showDot: boolean;
}

export interface AppInstallSnapshot {
  appName: string;
  shortName: string;
  iconUrl: string;
  currentVersion: string;
  latestVersion: string | null;
  releaseNotes: string[];
  updateSummary: string | null;
  updatePackageId: string | null;
  integrityVerified: boolean;
  installState: InstallState;
  detectedPlatform: DevicePlatform;
  desktopOs: DesktopOs;
  browser: DetectedBrowser;
  isStandalone: boolean;
  isSecureContext: boolean;
  canPromptInstall: boolean;
  isInstallModalOpen: boolean;
  selectedPlatform: DevicePlatform;
  isCheckingUpdates: boolean;
  isUpdating: boolean;
  isOfflineReady: boolean;
  swUpdateAvailable: boolean;
  serverUpdateAvailable: boolean;
  updateAcknowledgedVersion: string | null;
  pendingReload: boolean;
  hasUnsavedWorkWarning: boolean;
  lastCheckedAt: string | null;
  statusMessage: string | null;
  errorMessage: string | null;
  platforms: {
    android: PlatformPackageInfo;
    ios: PlatformPackageInfo;
    desktop: PlatformPackageInfo;
  };
  bottomIndicator: BottomNavIndicator;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const ACK_STORAGE_KEY = 'm2_install_ack_update_version';
const LAST_APPLIED_VERSION_KEY = 'm2_install_applied_version';
const SHA256_REGEX = /^[a-f0-9]{64}$/i;
const ALLOWED_PLATFORMS = new Set(['all', 'web', 'pwa', 'android', 'ios', 'desktop']);

export const DEFAULT_MISSING_REQUIREMENTS: Record<DevicePlatform, PlatformPackageInfo> = {
  android: {
    platform: 'android',
    packageType: 'APK',
    label: 'Android APK',
    status: 'NOT_CONFIGURED',
    version: null,
    downloadUrl: null,
    missingRequirements: [
      'Android wrapper project (Capacitor / TWA / native Gradle project)',
      'Android SDK & build tools in build environment',
      'Release signing keystore (.jks) and signing credentials',
    ],
  },
  ios: {
    platform: 'ios',
    packageType: 'IPA',
    label: 'iOS IPA',
    status: 'NOT_CONFIGURED',
    version: null,
    downloadUrl: null,
    missingRequirements: [
      'macOS build host with Xcode command-line tools',
      'Apple Developer Program account & App Store Connect record',
      'Valid iOS distribution certificate & provisioning profile',
    ],
  },
  desktop: {
    platform: 'desktop',
    packageType: 'DESKTOP',
    label: 'Desktop Installer',
    status: 'NOT_CONFIGURED',
    version: null,
    downloadUrl: null,
    missingRequirements: [
      'Desktop shell configuration (Electron or Tauri)',
      'Platform installers (.exe, .dmg, .AppImage) build pipeline',
      'Code-signing certificates for Windows / macOS distribution',
    ],
  },
};

export function detectDevicePlatform(
  userAgentInput?: string,
  platformInput?: string,
  maxTouchPointsInput?: number
): { platform: DevicePlatform; desktopOs: DesktopOs; browser: DetectedBrowser } {
  const ua = (
    userAgentInput ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '')
  ).toLowerCase();
  const navPlatform = (
    platformInput ?? (typeof navigator !== 'undefined' ? navigator.platform : '')
  ).toLowerCase();
  const maxTouchPoints =
    maxTouchPointsInput ?? (typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0);

  let browser: DetectedBrowser = 'unknown';
  if (/edg\//.test(ua)) browser = 'edge';
  else if (/samsungbrowser\//.test(ua)) browser = 'samsung';
  else if (/opr\/|opera/.test(ua)) browser = 'opera';
  else if (/firefox\/|fxios\//.test(ua)) browser = 'firefox';
  else if (/chrome\/|crios\//.test(ua)) browser = 'chrome';
  else if (/safari\//.test(ua)) browser = 'safari';

  const isIPadOS = navPlatform === 'macintel' && maxTouchPoints > 1;
  const isIOS = /iphone|ipad|ipod/.test(ua) || isIPadOS;
  if (isIOS) {
    return { platform: 'ios', desktopOs: 'unknown', browser };
  }

  if (/android/.test(ua)) {
    return { platform: 'android', desktopOs: 'unknown', browser };
  }

  let desktopOs: DesktopOs = 'unknown';
  if (/win/.test(navPlatform) || /windows/.test(ua)) {
    desktopOs = 'windows';
  } else if (/mac/.test(navPlatform) || /macintosh|mac os x/.test(ua)) {
    desktopOs = 'macos';
  } else if (/linux|x11|cros/.test(navPlatform) || /linux|x11|cros/.test(ua)) {
    desktopOs = 'linux';
  }

  return { platform: 'desktop', desktopOs, browser };
}

export function getDesktopOsLabel(os: DesktopOs): string {
  switch (os) {
    case 'windows':
      return 'Windows';
    case 'macos':
      return 'macOS';
    case 'linux':
      return 'Linux';
    default:
      return 'Computer';
  }
}

export function verifyUpdateManifestIntegrity(
  update: AvailableAppUpdate | null | undefined
): { valid: boolean; reason?: string } {
  if (!update) return { valid: false, reason: 'Missing update manifest payload.' };
  if (!update.packageId || typeof update.packageId !== 'string') {
    return { valid: false, reason: 'Invalid package identifier.' };
  }
  if (!isValidSemver(update.version)) {
    return { valid: false, reason: `Invalid semantic version: ${String(update.version)}` };
  }
  if (update.platform && !ALLOWED_PLATFORMS.has(update.platform)) {
    return { valid: false, reason: `Unsupported package platform: ${update.platform}` };
  }
  if (!update.integrity || update.integrity.signatureVerified !== true) {
    return { valid: false, reason: 'Update signature is not verified.' };
  }
  if (!update.integrity.sha256Checksum || !SHA256_REGEX.test(update.integrity.sha256Checksum)) {
    return { valid: false, reason: 'Invalid SHA-256 integrity checksum.' };
  }
  return { valid: true };
}

export function sanitizePlatformPackage(
  raw: Partial<PlatformPackageInfo> | undefined,
  fallback: PlatformPackageInfo
): PlatformPackageInfo {
  if (!raw || raw.status !== 'AVAILABLE' || !raw.downloadUrl) {
    return {
      ...fallback,
      missingRequirements:
        Array.isArray(raw?.missingRequirements) && raw.missingRequirements.length > 0
          ? raw.missingRequirements
          : fallback.missingRequirements,
    };
  }

  // Only allow safe relative or HTTPS download URLs; never javascript: or plain http:
  const url = raw.downloadUrl.trim();
  const isSafeUrl = url.startsWith('https://') || (url.startsWith('/') && !url.startsWith('//'));
  if (!isSafeUrl || (raw.version && !isValidSemver(raw.version))) {
    return {
      ...fallback,
      status: 'NOT_CONFIGURED',
      downloadUrl: null,
      version: null,
    };
  }

  return {
    platform: fallback.platform,
    packageType: fallback.packageType,
    label: raw.label || fallback.label,
    status: 'AVAILABLE',
    version: raw.version || null,
    downloadUrl: url,
    missingRequirements: [],
  };
}

export function resolveInstallState(params: {
  isStandalone: boolean;
  canPromptInstall: boolean;
  isInstalling: boolean;
  isUpdating: boolean;
  installFailed: boolean;
  hasUpdateAvailable: boolean;
  hasCheckedUpdates: boolean;
  isSecureContext: boolean;
  detectedPlatform: DevicePlatform;
  browser: DetectedBrowser;
  isNativePackageAvailable: boolean;
}): InstallState {
  if (params.isInstalling || params.isUpdating) return 'INSTALLING';
  if (params.hasUpdateAvailable) return 'UPDATE_AVAILABLE';
  if (params.installFailed) return 'INSTALLATION_FAILED';

  if (params.isStandalone) {
    return params.hasCheckedUpdates ? 'UP_TO_DATE' : 'INSTALLED';
  }

  if (!params.isSecureContext && !params.isNativePackageAvailable) {
    return 'PLATFORM_NOT_SUPPORTED';
  }

  if (params.canPromptInstall || params.isNativePackageAvailable) {
    return 'INSTALL_AVAILABLE';
  }

  // iOS Safari & supported modern browsers can still install via Add to Home Screen / menu
  if (params.detectedPlatform === 'ios') {
    return 'NOT_INSTALLED';
  }

  if (
    params.browser === 'chrome' ||
    params.browser === 'edge' ||
    params.browser === 'samsung' ||
    params.browser === 'opera' ||
    params.browser === 'safari' ||
    params.browser === 'firefox'
  ) {
    return 'NOT_INSTALLED';
  }

  return 'PLATFORM_NOT_SUPPORTED';
}

export function getBottomNavIndicator(
  state: InstallState,
  isUpdating: boolean,
  hasUnacknowledgedUpdate: boolean
): BottomNavIndicator {
  if (isUpdating || state === 'INSTALLING') {
    return { label: 'Updating...', badgeText: null, tone: 'busy', showDot: true };
  }
  if (state === 'UPDATE_AVAILABLE') {
    return {
      label: 'Install App',
      badgeText: 'Update',
      tone: 'update',
      showDot: hasUnacknowledgedUpdate,
    };
  }
  if (state === 'UP_TO_DATE') {
    return { label: 'Up to date', badgeText: null, tone: 'ok', showDot: false };
  }
  if (state === 'INSTALLED') {
    return { label: 'Installed', badgeText: null, tone: 'ok', showDot: false };
  }
  if (state === 'INSTALLATION_FAILED') {
    return { label: 'Install App', badgeText: 'Retry', tone: 'error', showDot: true };
  }
  return { label: 'Install App', badgeText: null, tone: 'default', showDot: false };
}

function readLocalStorage(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {}
  return null;
}

function writeLocalStorage(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {}
}

function detectInitialAppName(): string {
  if (typeof document !== 'undefined' && document.title) {
    const clean = document.title.split('|')[0].split('—')[0].trim();
    if (clean && clean.length <= 48) return clean;
  }
  return 'M2-AI Master';
}

function isLocalhostHost(): boolean {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

class M2AppInstallAndUpdateService {
  private listeners = new Set<() => void>();
  private dirtyWorkGuards = new Set<() => boolean>();
  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private swUpdater: ((reloadPage?: boolean) => Promise<void>) | null = null;
  private browserListenersAttached = false;
  private autoCheckScheduled = false;

  private appName = detectInitialAppName();
  private shortName = 'M2 Master';
  private iconUrl = '/pwa-192x192.png';
  private currentVersion = '2.4.0';
  private latestVersion: string | null = null;
  private releaseNotes: string[] = [];
  private updateSummary: string | null = null;
  private updatePackageId: string | null = null;
  private integrityVerified = false;
  private detectedPlatform: DevicePlatform = 'desktop';
  private desktopOs: DesktopOs = 'unknown';
  private browser: DetectedBrowser = 'unknown';
  private isStandalone = false;
  private isSecure = true;
  private isInstallModalOpen = false;
  private selectedPlatform: DevicePlatform = 'desktop';
  private isInstalling = false;
  private isCheckingUpdates = false;
  private hasCheckedUpdates = false;
  private isUpdating = false;
  private installFailed = false;
  private isOfflineReady = false;
  private swUpdateAvailable = false;
  private serverUpdateAvailable = false;
  private updateAcknowledgedVersion: string | null = null;
  private pendingReload = false;
  private hasUnsavedWorkWarning = false;
  private lastCheckedAt: string | null = null;
  private statusMessage: string | null = null;
  private errorMessage: string | null = null;
  private platforms: {
    android: PlatformPackageInfo;
    ios: PlatformPackageInfo;
    desktop: PlatformPackageInfo;
  } = {
    android: { ...DEFAULT_MISSING_REQUIREMENTS.android },
    ios: { ...DEFAULT_MISSING_REQUIREMENTS.ios },
    desktop: { ...DEFAULT_MISSING_REQUIREMENTS.desktop },
  };

  constructor() {
    this.updateAcknowledgedVersion = readLocalStorage(ACK_STORAGE_KEY);
    const applied = readLocalStorage(LAST_APPLIED_VERSION_KEY);
    if (applied && isValidSemver(applied)) {
      try {
        if (compareSemver(applied, this.currentVersion) > 0) {
          this.currentVersion = applied;
        }
      } catch {}
    }

    const detected = detectDevicePlatform();
    this.detectedPlatform = detected.platform;
    this.desktopOs = detected.desktopOs;
    this.browser = detected.browser;
    this.selectedPlatform = detected.platform;

    if (typeof window !== 'undefined') {
      this.isStandalone =
        Boolean(window.matchMedia?.('(display-mode: standalone)').matches) ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      this.isSecure = window.isSecureContext || window.location.protocol === 'https:' || isLocalhostHost();
    }
  }

  initBrowserListeners(): void {
    if (typeof window === 'undefined' || this.browserListenersAttached) return;
    this.browserListenersAttached = true;

    const detected = detectDevicePlatform();
    this.detectedPlatform = detected.platform;
    this.desktopOs = detected.desktopOs;
    this.browser = detected.browser;
    this.selectedPlatform = detected.platform;
    this.isStandalone =
      Boolean(window.matchMedia?.('(display-mode: standalone)').matches) ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    this.isSecure = window.isSecureContext || window.location.protocol === 'https:' || isLocalhostHost();

    window.addEventListener('beforeinstallprompt', this.handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', this.handleAppInstalled);

    try {
      const mql = window.matchMedia('(display-mode: standalone)');
      const onChange = (e: MediaQueryListEvent) => {
        this.isStandalone = e.matches;
        this.emit();
      };
      if (typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', onChange);
      }
    } catch {}

    if (!this.autoCheckScheduled) {
      this.autoCheckScheduled = true;
      setTimeout(() => {
        void this.checkForUpdates({ silent: true });
      }, 1500);
    }
  }

  private handleBeforeInstallPrompt = (e: Event): void => {
    e.preventDefault();
    this.deferredPrompt = e as BeforeInstallPromptEvent;
    this.installFailed = false;
    this.errorMessage = null;
    this.emit();
  };

  private handleAppInstalled = (): void => {
    this.isStandalone = true;
    this.deferredPrompt = null;
    this.isInstalling = false;
    this.installFailed = false;
    this.errorMessage = null;
    this.statusMessage = `${this.shortName} was installed on this device.`;
    this.emit();
  };

  setServiceWorkerUpdater(fn: (reloadPage?: boolean) => Promise<void>): void {
    this.swUpdater = fn;
  }

  notifyServiceWorkerUpdateAvailable(): void {
    this.swUpdateAvailable = true;
    this.statusMessage = 'A new application version is ready to install.';
    this.emit();
  }

  notifyOfflineReady(): void {
    this.isOfflineReady = true;
    this.emit();
  }

  registerDirtyWorkGuard(guard: () => boolean): () => void {
    this.dirtyWorkGuards.add(guard);
    return () => {
      this.dirtyWorkGuards.delete(guard);
    };
  }

  hasActiveUnsavedWork(): boolean {
    try {
      for (const guard of this.dirtyWorkGuards) {
        if (guard()) return true;
      }
      if (typeof window !== 'undefined') {
        const flag = (window as unknown as { __M2_HAS_UNSAVED_WORK__?: boolean })
          .__M2_HAS_UNSAVED_WORK__;
        if (flag === true) return true;
      }
    } catch {}
    return false;
  }

  private hasUpdateAvailable(): boolean {
    return this.swUpdateAvailable || this.serverUpdateAvailable;
  }

  private hasUnacknowledgedUpdate(): boolean {
    if (!this.hasUpdateAvailable()) return false;
    if (this.swUpdateAvailable && this.updateAcknowledgedVersion !== 'sw-pending') return true;
    if (this.latestVersion && this.updateAcknowledgedVersion === this.latestVersion) return false;
    return true;
  }

  getSnapshot(): AppInstallSnapshot {
    const isNativeAvailable = this.platforms[this.detectedPlatform]?.status === 'AVAILABLE';
    const hasUpdate = this.hasUpdateAvailable();
    const installState = resolveInstallState({
      isStandalone: this.isStandalone,
      canPromptInstall: Boolean(this.deferredPrompt),
      isInstalling: this.isInstalling,
      isUpdating: this.isUpdating,
      installFailed: this.installFailed,
      hasUpdateAvailable: hasUpdate,
      hasCheckedUpdates: this.hasCheckedUpdates,
      isSecureContext: this.isSecure,
      detectedPlatform: this.detectedPlatform,
      browser: this.browser,
      isNativePackageAvailable: isNativeAvailable,
    });

    return {
      appName: this.appName,
      shortName: this.shortName,
      iconUrl: this.iconUrl,
      currentVersion: this.currentVersion,
      latestVersion: this.latestVersion,
      releaseNotes: [...this.releaseNotes],
      updateSummary: this.updateSummary,
      updatePackageId: this.updatePackageId,
      integrityVerified: this.integrityVerified,
      installState,
      detectedPlatform: this.detectedPlatform,
      desktopOs: this.desktopOs,
      browser: this.browser,
      isStandalone: this.isStandalone,
      isSecureContext: this.isSecure,
      canPromptInstall: Boolean(this.deferredPrompt),
      isInstallModalOpen: this.isInstallModalOpen,
      selectedPlatform: this.selectedPlatform,
      isCheckingUpdates: this.isCheckingUpdates,
      isUpdating: this.isUpdating,
      isOfflineReady: this.isOfflineReady,
      swUpdateAvailable: this.swUpdateAvailable,
      serverUpdateAvailable: this.serverUpdateAvailable,
      updateAcknowledgedVersion: this.updateAcknowledgedVersion,
      pendingReload: this.pendingReload,
      hasUnsavedWorkWarning: this.hasUnsavedWorkWarning,
      lastCheckedAt: this.lastCheckedAt,
      statusMessage: this.statusMessage,
      errorMessage: this.errorMessage,
      platforms: {
        android: { ...this.platforms.android },
        ios: { ...this.platforms.ios },
        desktop: { ...this.platforms.desktop },
      },
      bottomIndicator: getBottomNavIndicator(
        installState,
        this.isUpdating,
        this.hasUnacknowledgedUpdate()
      ),
    };
  }

  openModal(platform?: DevicePlatform): void {
    this.initBrowserListeners();
    this.selectedPlatform = platform || this.detectedPlatform;
    this.isInstallModalOpen = true;
    this.errorMessage = null;
    this.emit();
    void this.checkForUpdates({ silent: true });
  }

  closeModal(): void {
    this.isInstallModalOpen = false;
    this.emit();
  }

  setSelectedPlatform(platform: DevicePlatform): void {
    this.selectedPlatform = platform;
    this.emit();
  }

  dismissUpdateNotification(version?: string | null): void {
    const targetVersion = version || this.latestVersion || (this.swUpdateAvailable ? 'sw-pending' : null);
    if (!targetVersion) return;
    this.updateAcknowledgedVersion = targetVersion;
    writeLocalStorage(ACK_STORAGE_KEY, targetVersion);
    this.emit();
  }

  async installPwa(): Promise<boolean> {
    if (this.isStandalone) {
      this.statusMessage = `${this.shortName} is already installed on this device.`;
      this.emit();
      return true;
    }

    if (!this.deferredPrompt) {
      this.statusMessage = null;
      this.errorMessage =
        this.detectedPlatform === 'ios'
          ? 'Follow the Safari Share → Add to Home Screen steps below.'
          : 'Your browser has not offered an automatic install prompt yet. Use the browser menu to install this app.';
      this.emit();
      return false;
    }

    this.isInstalling = true;
    this.installFailed = false;
    this.errorMessage = null;
    this.statusMessage = 'Starting installation...';
    this.emit();

    try {
      await this.deferredPrompt.prompt();
      const { outcome } = await this.deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        this.isStandalone = true;
        this.deferredPrompt = null;
        this.isInstalling = false;
        this.installFailed = false;
        this.statusMessage = `${this.shortName} installed successfully.`;
        this.emit();
        return true;
      }

      this.isInstalling = false;
      this.statusMessage = 'Installation cancelled.';
      this.emit();
      return false;
    } catch (err) {
      this.isInstalling = false;
      this.installFailed = true;
      this.errorMessage =
        err instanceof Error ? `Installation failed: ${err.message}` : 'Installation failed.';
      this.emit();
      return false;
    }
  }

  async checkForUpdates(options?: { silent?: boolean }): Promise<void> {
    if (this.isCheckingUpdates) return;
    if (typeof fetch !== 'function') return;

    this.isCheckingUpdates = true;
    if (!options?.silent) {
      this.errorMessage = null;
      this.statusMessage = 'Checking for updates...';
    }
    this.emit();

    try {
      const response = await fetch('/api/app-install/manifest', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });

      if (response.ok) {
        const data = (await response.json()) as AppInstallManifestResponse;
        this.applyManifestResponse(data, !options?.silent);
      } else {
        // Fallback to existing Central Update Engine endpoint
        const fallbackRes = await fetch('/api/updates/check', {
          method: 'GET',
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        });
        if (fallbackRes.ok) {
          const fallbackJson = (await fallbackRes.json()) as {
            availableUpdates?: AvailableAppUpdate[];
          };
          const first = fallbackJson.availableUpdates?.[0] || null;
          this.applyCandidateUpdate(first, !options?.silent);
        }
      }

      this.hasCheckedUpdates = true;
      this.lastCheckedAt = new Date().toISOString();
    } catch {
      if (!options?.silent) {
        this.errorMessage = 'Could not reach the update service. Offline mode remains active.';
      }
    } finally {
      this.isCheckingUpdates = false;
      this.emit();
    }
  }

  private applyManifestResponse(data: AppInstallManifestResponse, showStatus: boolean): void {
    if (data.appName && typeof data.appName === 'string') this.appName = data.appName;
    if (data.shortName && typeof data.shortName === 'string') this.shortName = data.shortName;
    if (data.iconUrl && typeof data.iconUrl === 'string') this.iconUrl = data.iconUrl;

    const storedApplied = readLocalStorage(LAST_APPLIED_VERSION_KEY);
    if (data.currentVersion && isValidSemver(data.currentVersion)) {
      if (storedApplied && isValidSemver(storedApplied)) {
        this.currentVersion =
          compareSemver(storedApplied, data.currentVersion) > 0
            ? storedApplied
            : data.currentVersion;
      } else {
        this.currentVersion = data.currentVersion;
      }
    }

    if (data.platforms) {
      this.platforms = {
        android: sanitizePlatformPackage(data.platforms.android, DEFAULT_MISSING_REQUIREMENTS.android),
        ios: sanitizePlatformPackage(data.platforms.ios, DEFAULT_MISSING_REQUIREMENTS.ios),
        desktop: sanitizePlatformPackage(data.platforms.desktop, DEFAULT_MISSING_REQUIREMENTS.desktop),
      };
    }

    this.applyCandidateUpdate(data.latestUpdate, showStatus);
  }

  private applyCandidateUpdate(update: AvailableAppUpdate | null, showStatus: boolean): void {
    if (!update) {
      this.serverUpdateAvailable = false;
      this.latestVersion = this.currentVersion;
      this.releaseNotes = [];
      this.updateSummary = null;
      this.updatePackageId = null;
      this.integrityVerified = false;
      if (showStatus && !this.swUpdateAvailable) {
        this.statusMessage = `You are up to date (v${this.currentVersion}).`;
      }
      return;
    }

    const integrity = verifyUpdateManifestIntegrity(update);
    if (!integrity.valid) {
      this.serverUpdateAvailable = false;
      this.integrityVerified = false;
      this.errorMessage = `Update rejected: ${integrity.reason}`;
      return;
    }

    this.integrityVerified = true;
    this.latestVersion = update.version;
    this.releaseNotes = Array.isArray(update.changelog) ? update.changelog : [];
    this.updateSummary = update.summary || null;
    this.updatePackageId = update.packageId;

    if (isUpgrade(this.currentVersion, update.version)) {
      this.serverUpdateAvailable = true;
      if (showStatus) {
        this.statusMessage = `Version ${update.version} is available.`;
      }
    } else {
      this.serverUpdateAvailable = false;
      if (showStatus && !this.swUpdateAvailable) {
        this.statusMessage = `You are up to date (v${this.currentVersion}).`;
      }
    }
  }

  async applyUpdateNow(): Promise<{ applied: boolean; needsReload: boolean }> {
    if (this.isUpdating) {
      return { applied: false, needsReload: this.pendingReload };
    }

    if (!this.hasUpdateAvailable()) {
      this.statusMessage = `You are already up to date (v${this.currentVersion}).`;
      this.emit();
      return { applied: false, needsReload: false };
    }

    this.isUpdating = true;
    this.errorMessage = null;
    this.statusMessage = 'Applying verified update safely...';
    this.emit();

    const unsaved = this.hasActiveUnsavedWork();
    this.hasUnsavedWorkWarning = unsaved;

    try {
      // 1. Apply Central Update Engine release if a server update exists
      if (this.serverUpdateAvailable && this.latestVersion) {
        if (!this.integrityVerified) {
          throw new Error('Update package failed integrity verification.');
        }

        const res = await fetch('/api/updates/apply', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            packageId: this.updatePackageId,
            targetComponentId: 'M2-MASTER-CORE',
            version: this.latestVersion,
            scope: 'CORE',
          }),
        });

        if (!res.ok) {
          throw new Error(`Update server responded with status ${res.status}.`);
        }

        const result = (await res.json()) as { success?: boolean; message?: string };
        if (!result.success) {
          throw new Error(result.message || 'Update could not be applied.');
        }

        this.currentVersion = this.latestVersion;
        writeLocalStorage(LAST_APPLIED_VERSION_KEY, this.latestVersion);
        this.serverUpdateAvailable = false;
        this.updateAcknowledgedVersion = this.latestVersion;
        writeLocalStorage(ACK_STORAGE_KEY, this.latestVersion);
      }

      // 2. Trigger Service Worker update without forced mid-work reload
      if (this.swUpdateAvailable && this.swUpdater) {
        this.pendingReload = true;
        this.swUpdateAvailable = false;
        if (!unsaved) {
          // Activate new worker safely and ask user to reload cleanly
          this.statusMessage = 'Update ready. Click Reload to finish applying.';
        } else {
          this.statusMessage =
            'Update downloaded safely. Save your active work before reloading.';
        }
        this.isUpdating = false;
        this.emit();
        return { applied: true, needsReload: true };
      }

      this.isUpdating = false;
      this.pendingReload = this.swUpdateAvailable;
      this.statusMessage = `Updated cleanly to v${this.currentVersion}. Your data was preserved.`;
      this.emit();
      return { applied: true, needsReload: this.pendingReload };
    } catch (err) {
      this.isUpdating = false;
      this.errorMessage =
        err instanceof Error ? err.message : 'Failed to apply update. Your data is safe.';
      this.emit();
      return { applied: false, needsReload: false };
    }
  }

  async reloadToApplyPendingUpdate(force = false): Promise<boolean> {
    if (!force && this.hasActiveUnsavedWork()) {
      this.hasUnsavedWorkWarning = true;
      this.statusMessage = 'Unsaved work detected. Please save your changes before reloading.';
      this.emit();
      return false;
    }

    this.hasUnsavedWorkWarning = false;
    this.pendingReload = false;
    this.emit();

    if (this.swUpdater) {
      await this.swUpdater(true);
      return true;
    }
    if (typeof window !== 'undefined') {
      window.location.reload();
      return true;
    }
    return false;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    this.listeners.forEach((cb) => {
      try {
        cb();
      } catch {}
    });
  }

  /**
   * Test helper: lets automated tests feed a mock manifest/state without mutating production data.
   */
  __applyTestManifestForVerification(data: AppInstallManifestResponse): void {
    this.applyManifestResponse(data, false);
    this.hasCheckedUpdates = true;
    this.emit();
  }
}

export const m2AppInstallAndUpdateService = new M2AppInstallAndUpdateService();
