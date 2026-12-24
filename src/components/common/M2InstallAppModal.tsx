import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Laptop,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  TabletSmartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useM2Language } from '../../hooks/useM2Language';
import { BACK_PRIORITY, useM2BackLayer } from '../../hooks/useM2BackHandler';
import { m2ModuleSkinControllerService, ModuleSkin } from '../../services/m2ModuleSkinControllerService';
import {
  DevicePlatform,
  getDesktopOsLabel,
  InstallState,
  PlatformPackageInfo,
} from '../../services/m2AppInstallAndUpdateService';
import { m2UiSoundService } from '../../services/m2UiSoundService';

interface SkinPalette {
  shellBg: string;
  shellBorder: string;
  headerBorder: string;
  titleText: string;
  mutedText: string;
  cardBg: string;
  cardBorder: string;
  activeCardBg: string;
  activeCardBorder: string;
  primaryBtn: string;
  secondaryBtn: string;
  accentText: string;
  accentSoftBg: string;
}

function getSkinPalette(skin: ModuleSkin, isJarvis: boolean): SkinPalette {
  if (isJarvis) {
    return {
      shellBg: 'bg-[#060f1a]/95',
      shellBorder: 'border-cyan-500/45',
      headerBorder: 'border-cyan-500/25',
      titleText: 'text-cyan-200',
      mutedText: 'text-slate-300/80',
      cardBg: 'bg-[#081726]/80',
      cardBorder: 'border-cyan-500/20',
      activeCardBg: 'bg-cyan-500/15',
      activeCardBorder: 'border-cyan-400/75',
      primaryBtn: 'bg-cyan-400 hover:bg-cyan-300 text-slate-950',
      secondaryBtn: 'bg-slate-900 hover:bg-slate-800 border border-cyan-500/35 text-cyan-100',
      accentText: 'text-cyan-300',
      accentSoftBg: 'bg-cyan-500/10 border-cyan-400/30',
    };
  }
  if (skin === 'COPPER') {
    return {
      shellBg: 'bg-[#170c08]/95',
      shellBorder: 'border-orange-500/45',
      headerBorder: 'border-orange-500/25',
      titleText: 'text-orange-200',
      mutedText: 'text-orange-100/75',
      cardBg: 'bg-[#22120c]/85',
      cardBorder: 'border-orange-500/25',
      activeCardBg: 'bg-orange-500/15',
      activeCardBorder: 'border-orange-400/80',
      primaryBtn: 'bg-orange-400 hover:bg-orange-300 text-stone-950',
      secondaryBtn: 'bg-[#24130d] hover:bg-[#331a11] border border-orange-500/40 text-orange-100',
      accentText: 'text-orange-300',
      accentSoftBg: 'bg-orange-500/10 border-orange-400/35',
    };
  }
  if (skin === 'AZURE') {
    return {
      shellBg: 'bg-[#05122b]/95',
      shellBorder: 'border-sky-400/45',
      headerBorder: 'border-sky-400/25',
      titleText: 'text-sky-200',
      mutedText: 'text-sky-100/75',
      cardBg: 'bg-[#091c40]/85',
      cardBorder: 'border-sky-400/20',
      activeCardBg: 'bg-sky-500/15',
      activeCardBorder: 'border-sky-300/80',
      primaryBtn: 'bg-sky-400 hover:bg-sky-300 text-slate-950',
      secondaryBtn: 'bg-[#0b2350] hover:bg-[#10306b] border border-sky-400/40 text-sky-100',
      accentText: 'text-sky-300',
      accentSoftBg: 'bg-sky-500/10 border-sky-400/35',
    };
  }
  if (skin === 'VIOLET') {
    return {
      shellBg: 'bg-[#120624]/95',
      shellBorder: 'border-purple-400/45',
      headerBorder: 'border-purple-400/25',
      titleText: 'text-purple-200',
      mutedText: 'text-purple-100/75',
      cardBg: 'bg-[#1b0936]/85',
      cardBorder: 'border-purple-400/20',
      activeCardBg: 'bg-purple-500/15',
      activeCardBorder: 'border-purple-300/80',
      primaryBtn: 'bg-purple-400 hover:bg-purple-300 text-slate-950',
      secondaryBtn: 'bg-[#240d47] hover:bg-[#331363] border border-purple-400/40 text-purple-100',
      accentText: 'text-purple-300',
      accentSoftBg: 'bg-purple-500/10 border-purple-400/35',
    };
  }
  return {
    shellBg: 'bg-[#110c06]/95',
    shellBorder: 'border-amber-500/45',
    headerBorder: 'border-amber-500/25',
    titleText: 'text-amber-300',
    mutedText: 'text-amber-100/75',
    cardBg: 'bg-[#191108]/85',
    cardBorder: 'border-amber-500/25',
    activeCardBg: 'bg-amber-500/15',
    activeCardBorder: 'border-amber-400/80',
    primaryBtn: 'bg-amber-400 hover:bg-amber-300 text-stone-950',
    secondaryBtn: 'bg-[#20160a] hover:bg-[#2d1f0e] border border-amber-500/40 text-amber-100',
    accentText: 'text-amber-300',
    accentSoftBg: 'bg-amber-500/10 border-amber-400/35',
  };
}

function formatStateLabel(state: InstallState): string {
  switch (state) {
    case 'INSTALL_AVAILABLE':
      return 'Install Available';
    case 'INSTALLING':
      return 'Installing...';
    case 'INSTALLED':
      return 'Installed';
    case 'UPDATE_AVAILABLE':
      return 'Update Available';
    case 'UP_TO_DATE':
      return 'Up to date';
    case 'INSTALLATION_FAILED':
      return 'Installation Failed';
    case 'PLATFORM_NOT_SUPPORTED':
      return 'Browser Limited';
    default:
      return 'Not Installed';
  }
}

export const M2InstallAppModal: React.FC = () => {
  const {
    snapshot,
    install,
    closeInstallModal,
    setSelectedPlatform,
    checkForUpdates,
    applyUpdate,
    reloadToFinishUpdate,
    dismissUpdate,
  } = usePWAInstall();
  const { t } = useM2Language();

  const [skin, setSkin] = useState<ModuleSkin>(() =>
    m2ModuleSkinControllerService.getSkin('MOD-DASH')
  );
  const [isJarvis, setIsJarvis] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isJarvisActive()
  );

  useEffect(() => {
    const syncSkin = () => {
      setSkin(m2ModuleSkinControllerService.getSkin('MOD-DASH'));
      setIsJarvis(m2ModuleSkinControllerService.isJarvisActive());
    };
    syncSkin();
    const unsub = m2ModuleSkinControllerService.subscribe(syncSkin);
    return unsub;
  }, []);

  useM2BackLayer(snapshot.isInstallModalOpen, {
    id: 'universal-install-app-modal',
    priority: BACK_PRIORITY.MODAL,
    label: t('installCenter.title'),
    handler: () => {
      closeInstallModal();
      return true;
    },
  });

  if (!snapshot.isInstallModalOpen || typeof document === 'undefined') {
    return null;
  }

  const palette = getSkinPalette(skin, isJarvis);
  const desktopLabel = getDesktopOsLabel(snapshot.desktopOs);
  const selected = snapshot.selectedPlatform;
  const nativePkg: PlatformPackageInfo = snapshot.platforms[selected];
  const hasUpdate = snapshot.serverUpdateAvailable || snapshot.swUpdateAvailable;

  const platformOptions: Array<{
    id: DevicePlatform;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'android',
      title: t('installCenter.android'),
      subtitle: 'PWA / APK Check',
      icon: <Smartphone className="w-5 h-5" />,
    },
    {
      id: 'ios',
      title: t('installCenter.ios'),
      subtitle: 'Safari Home Screen',
      icon: <TabletSmartphone className="w-5 h-5" />,
    },
    {
      id: 'desktop',
      title: t('installCenter.desktop'),
      subtitle:
        snapshot.desktopOs !== 'unknown'
          ? `${desktopLabel} / Browser App`
          : 'Windows, macOS, Linux',
      icon: <Laptop className="w-5 h-5" />,
    },
  ];

  const stateToneClass =
    snapshot.installState === 'UPDATE_AVAILABLE'
      ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
      : snapshot.installState === 'INSTALLED' || snapshot.installState === 'UP_TO_DATE'
      ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
      : snapshot.installState === 'INSTALLATION_FAILED'
      ? 'border-rose-400/60 bg-rose-500/15 text-rose-200'
      : `${palette.accentSoftBg} ${palette.accentText}`;

  const renderPlatformGuidance = () => {
    if (selected === 'android') {
      return (
        <div className="space-y-3">
          <div className={`rounded-xl border p-3.5 ${palette.cardBg} ${palette.cardBorder}`}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-white">Android App Installation (PWA)</h4>
                <p className={`text-xs mt-1 leading-relaxed ${palette.mutedText}`}>
                  {snapshot.isStandalone
                    ? `${snapshot.shortName} is already installed on this device.`
                    : snapshot.canPromptInstall && snapshot.detectedPlatform === 'android'
                    ? `Install ${snapshot.shortName} directly to your home screen for full-screen offline access.`
                    : 'Open this app in Chrome or Samsung Internet on Android, tap the menu (⋮), and choose "Install app" or "Add to Home screen".'}
                </p>
              </div>
              {!snapshot.isStandalone && snapshot.canPromptInstall && (
                <button
                  type="button"
                  data-testid="btn-modal-pwa-install-android"
                  disabled={snapshot.installState === 'INSTALLING'}
                  onClick={() => {
                    m2UiSoundService.playClick(true);
                    void install();
                  }}
                  className={`shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 ${palette.primaryBtn}`}
                >
                  {snapshot.installState === 'INSTALLING' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  <span>{t('installCenter.installNow')}</span>
                </button>
              )}
            </div>
          </div>

          {renderNativePackageCard(nativePkg)}
        </div>
      );
    }

    if (selected === 'ios') {
      return (
        <div className="space-y-3">
          <div className={`rounded-xl border p-3.5 ${palette.cardBg} ${palette.cardBorder} space-y-2.5`}>
            <h4 className="text-sm font-bold text-white">iPhone / iPad Installation (Add to Home Screen)</h4>
            <ol className={`text-xs space-y-1.5 leading-relaxed list-decimal list-inside ${palette.mutedText}`}>
              <li>Open this website in <strong className="text-white">Safari</strong> on your iPhone or iPad.</li>
              <li>Tap the <strong className="text-white">Share</strong> button in the browser toolbar.</li>
              <li>Scroll down and select <strong className="text-white">Add to Home Screen</strong>.</li>
              <li>Tap <strong className="text-white">Add</strong> to launch {snapshot.shortName} like an app.</li>
            </ol>
            {snapshot.isStandalone && (
              <p className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Already running in installed Home Screen mode.
              </p>
            )}
          </div>

          {renderNativePackageCard(nativePkg)}
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div className={`rounded-xl border p-3.5 ${palette.cardBg} ${palette.cardBorder}`}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-white">
                {snapshot.desktopOs !== 'unknown'
                  ? `${desktopLabel} Browser App Installation (PWA)`
                  : 'Computer Browser App Installation (PWA)'}
              </h4>
              <p className={`text-xs mt-1 leading-relaxed ${palette.mutedText}`}>
                {snapshot.isStandalone
                  ? `${snapshot.shortName} is already installed on this computer.`
                  : snapshot.canPromptInstall
                  ? `Install ${snapshot.shortName} as a standalone desktop window with fast startup and offline caching.`
                  : 'In Chrome or Edge, click the Install icon on the right side of the address bar (or open the browser menu → Save and share → Install app).'}
              </p>
            </div>
            {!snapshot.isStandalone && snapshot.canPromptInstall && (
              <button
                type="button"
                data-testid="btn-modal-pwa-install-desktop"
                disabled={snapshot.installState === 'INSTALLING'}
                onClick={() => {
                  m2UiSoundService.playClick(true);
                  void install();
                }}
                className={`shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 ${palette.primaryBtn}`}
              >
                {snapshot.installState === 'INSTALLING' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>{t('installCenter.installNow')}</span>
              </button>
            )}
          </div>
        </div>

        {renderNativePackageCard(nativePkg)}
      </div>
    );
  };

  const renderNativePackageCard = (pkg: PlatformPackageInfo) => {
    if (pkg.status === 'AVAILABLE' && pkg.downloadUrl) {
      return (
        <div className={`rounded-xl border p-3.5 ${palette.cardBg} border-emerald-500/35 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3`}>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-white uppercase tracking-wide">{pkg.label}</h4>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/40 text-emerald-300">
                v{pkg.version || snapshot.currentVersion}
              </span>
            </div>
            <p className={`text-xs mt-1 ${palette.mutedText}`}>
              Signed package verified and ready for download.
            </p>
          </div>
          <a
            href={pkg.downloadUrl}
            download
            className={`shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors ${palette.primaryBtn}`}
          >
            <Download className="w-4 h-4" />
            <span>Download {pkg.packageType}</span>
          </a>
        </div>
      );
    }

    return (
      <div className={`rounded-xl border p-3.5 ${palette.cardBg} border-white/10`}>
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs font-bold text-white/90 uppercase tracking-wide">
            {pkg.label}
          </h4>
          <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border border-amber-500/35 bg-amber-500/10 text-amber-200">
            {t('installCenter.notConfigured')}
          </span>
        </div>
        <p className={`text-xs mt-1.5 ${palette.mutedText}`}>
          {t('installCenter.missingRequirements')}
        </p>
        <ul className="mt-1.5 space-y-1 text-[11px] text-white/70 list-disc list-inside">
          {pkg.missingRequirements.map((req, idx) => (
            <li key={idx}>{req}</li>
          ))}
        </ul>
      </div>
    );
  };

  return createPortal(
    <div
      id="m2-install-app-modal-backdrop"
      data-testid="m2-install-app-modal"
      className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="m2-install-modal-title"
      onClick={closeInstallModal}
    >
      <div
        className={`relative w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden text-white my-auto ${palette.shellBg} ${palette.shellBorder}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`flex items-start justify-between gap-3 px-4 sm:px-6 py-4 border-b ${palette.headerBorder}`}>
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={snapshot.iconUrl}
              alt={snapshot.appName}
              className="w-11 h-11 rounded-xl border border-white/15 bg-black/40 shrink-0 object-cover"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="m2-install-modal-title"
                  className={`text-base sm:text-lg font-black tracking-wide ${palette.titleText}`}
                >
                  {t('installCenter.title')}
                </h2>
                <span
                  data-testid="install-state-badge"
                  className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${stateToneClass}`}
                >
                  {formatStateLabel(snapshot.installState)}
                </span>
              </div>
              <p className={`text-xs mt-0.5 ${palette.mutedText}`}>
                {t('installCenter.description')}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="btn-close-install-modal"
            onClick={() => {
              m2UiSoundService.playClick(true);
              closeInstallModal();
            }}
            className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            aria-label={t('pwa.close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 space-y-5 max-h-[calc(100vh-9rem)] overflow-y-auto custom-scrollbar">
          {/* App identity & version summary row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            <div className={`rounded-xl border px-3 py-2.5 ${palette.cardBg} ${palette.cardBorder}`}>
              <div className={`text-[10px] uppercase tracking-wider ${palette.mutedText}`}>
                Application
              </div>
              <div className="font-bold text-white truncate mt-0.5">{snapshot.appName}</div>
            </div>
            <div className={`rounded-xl border px-3 py-2.5 ${palette.cardBg} ${palette.cardBorder}`}>
              <div className={`text-[10px] uppercase tracking-wider ${palette.mutedText}`}>
                {t('installCenter.currentVersion')}
              </div>
              <div className="font-mono font-bold text-white mt-0.5">
                v{snapshot.currentVersion}
              </div>
            </div>
            <div className={`col-span-2 sm:col-span-1 rounded-xl border px-3 py-2.5 ${palette.cardBg} ${palette.cardBorder}`}>
              <div className={`text-[10px] uppercase tracking-wider ${palette.mutedText}`}>
                {t('installCenter.latestVersion')}
              </div>
              <div className={`font-mono font-bold mt-0.5 ${hasUpdate ? 'text-emerald-300' : 'text-white'}`}>
                v{snapshot.latestVersion || snapshot.currentVersion}
              </div>
            </div>
          </div>

          {/* 3 Platform Selector Cards */}
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {platformOptions.map((opt) => {
                const isSelected = selected === opt.id;
                const isDetected = snapshot.detectedPlatform === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`platform-card-${opt.id}`}
                    onClick={() => {
                      m2UiSoundService.playClick(true);
                      setSelectedPlatform(opt.id);
                    }}
                    className={`relative text-left rounded-xl border p-3.5 transition-all cursor-pointer ${
                      isSelected
                        ? `${palette.activeCardBg} ${palette.activeCardBorder} shadow-lg`
                        : `${palette.cardBg} ${palette.cardBorder} hover:border-white/30`
                    }`}
                  >
                    {isDetected && (
                      <span className="absolute top-2.5 right-2.5 text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300">
                        {t('installCenter.detected')}
                      </span>
                    )}
                    <div className={`mb-2 ${isSelected ? palette.accentText : 'text-white/75'}`}>
                      {opt.icon}
                    </div>
                    <div className="text-sm font-bold text-white">{opt.title}</div>
                    <div className={`text-[11px] mt-0.5 ${palette.mutedText}`}>{opt.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Platform Instructions & Package Status */}
          {renderPlatformGuidance()}

          {/* Update Center Section */}
          <div className={`rounded-xl border p-4 space-y-3 ${palette.cardBg} ${palette.cardBorder}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <RefreshCw className={`w-4 h-4 ${snapshot.isCheckingUpdates ? 'animate-spin' : ''} ${palette.accentText}`} />
                <h3 className="text-sm font-bold text-white">{t('installCenter.updateCenter')}</h3>
                {snapshot.integrityVerified && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-emerald-400/35 bg-emerald-500/10 text-emerald-300">
                    <ShieldCheck className="w-3 h-3" />
                    {t('installCenter.verified')}
                  </span>
                )}
              </div>

              <button
                type="button"
                data-testid="btn-check-updates"
                disabled={snapshot.isCheckingUpdates || snapshot.isUpdating}
                onClick={() => {
                  m2UiSoundService.playClick(true);
                  void checkForUpdates({ silent: false });
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 ${palette.secondaryBtn}`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${snapshot.isCheckingUpdates ? 'animate-spin' : ''}`} />
                <span>
                  {snapshot.isCheckingUpdates
                    ? t('installCenter.checking')
                    : t('installCenter.checkUpdates')}
                </span>
              </button>
            </div>

            {snapshot.updateSummary && (
              <p className={`text-xs leading-relaxed ${palette.mutedText}`}>
                {snapshot.updateSummary}
              </p>
            )}

            {snapshot.releaseNotes.length > 0 && (
              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                  {t('installCenter.releaseNotes')}
                </div>
                <ul className="space-y-1 text-xs text-white/80 list-disc list-inside">
                  {snapshot.releaseNotes.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              </div>
            )}

            {snapshot.hasUnsavedWorkWarning && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-400/50 bg-amber-500/10 p-2.5 text-xs text-amber-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Unsaved changes detected. Please save your work before reloading to finish the update.</span>
              </div>
            )}

            {snapshot.statusMessage && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{snapshot.statusMessage}</span>
              </div>
            )}

            {snapshot.errorMessage && (
              <div className="flex items-center gap-2 rounded-lg border border-rose-400/45 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{snapshot.errorMessage}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {hasUpdate && !snapshot.pendingReload && (
                <>
                  <button
                    type="button"
                    data-testid="btn-update-now"
                    disabled={snapshot.isUpdating}
                    onClick={() => {
                      m2UiSoundService.playClick(true);
                      void applyUpdate();
                    }}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black tracking-wide transition-colors cursor-pointer disabled:opacity-60 ${palette.primaryBtn}`}
                  >
                    {snapshot.isUpdating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {snapshot.isUpdating
                        ? t('installCenter.updating')
                        : t('installCenter.updateNow')}
                    </span>
                  </button>
                  <button
                    type="button"
                    data-testid="btn-dismiss-update"
                    onClick={() => {
                      m2UiSoundService.playClick(true);
                      dismissUpdate();
                    }}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${palette.secondaryBtn}`}
                  >
                    {t('installCenter.remindLater')}
                  </button>
                </>
              )}

              {snapshot.pendingReload && (
                <button
                  type="button"
                  data-testid="btn-reload-finish-update"
                  onClick={() => {
                    m2UiSoundService.playClick(true);
                    void reloadToFinishUpdate(false);
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black tracking-wide transition-colors cursor-pointer ${palette.primaryBtn}`}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{t('installCenter.reloadNow')}</span>
                </button>
              )}

              {!hasUpdate && !snapshot.pendingReload && (
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {t('installCenter.upToDateLabel')} (v{snapshot.currentVersion})
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
