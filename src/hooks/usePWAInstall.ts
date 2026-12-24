import { useEffect, useState } from 'react';
import {
  AppInstallSnapshot,
  DevicePlatform,
  m2AppInstallAndUpdateService,
} from '../services/m2AppInstallAndUpdateService';

export function usePWAInstall() {
  const [snapshot, setSnapshot] = useState<AppInstallSnapshot>(() =>
    m2AppInstallAndUpdateService.getSnapshot()
  );

  useEffect(() => {
    m2AppInstallAndUpdateService.initBrowserListeners();
    setSnapshot(m2AppInstallAndUpdateService.getSnapshot());
    const unsub = m2AppInstallAndUpdateService.subscribe(() => {
      setSnapshot(m2AppInstallAndUpdateService.getSnapshot());
    });
    return unsub;
  }, []);

  const install = async () => m2AppInstallAndUpdateService.installPwa();
  const openInstallModal = (platform?: DevicePlatform) =>
    m2AppInstallAndUpdateService.openModal(platform);
  const closeInstallModal = () => m2AppInstallAndUpdateService.closeModal();
  const setSelectedPlatform = (platform: DevicePlatform) =>
    m2AppInstallAndUpdateService.setSelectedPlatform(platform);
  const checkForUpdates = (options?: { silent?: boolean }) =>
    m2AppInstallAndUpdateService.checkForUpdates(options);
  const applyUpdate = () => m2AppInstallAndUpdateService.applyUpdateNow();
  const reloadToFinishUpdate = (force = false) =>
    m2AppInstallAndUpdateService.reloadToApplyPendingUpdate(force);
  const dismissUpdate = (version?: string | null) =>
    m2AppInstallAndUpdateService.dismissUpdateNotification(version);

  return {
    snapshot,
    // Legacy properties preserved for backward compatibility
    isInstallable: snapshot.canPromptInstall,
    isInstalled: snapshot.isStandalone,
    isIOS: snapshot.detectedPlatform === 'ios',
    isAndroid: snapshot.detectedPlatform === 'android',
    isDesktop: snapshot.detectedPlatform === 'desktop',
    installState: snapshot.installState,
    detectedPlatform: snapshot.detectedPlatform,
    desktopOs: snapshot.desktopOs,
    updateAvailable: snapshot.serverUpdateAvailable || snapshot.swUpdateAvailable,
    currentVersion: snapshot.currentVersion,
    latestVersion: snapshot.latestVersion,
    releaseNotes: snapshot.releaseNotes,
    isUpdating: snapshot.isUpdating,
    pendingReload: snapshot.pendingReload,
    installError: snapshot.errorMessage,
    bottomIndicator: snapshot.bottomIndicator,
    install,
    openInstallModal,
    closeInstallModal,
    setSelectedPlatform,
    checkForUpdates,
    applyUpdate,
    reloadToFinishUpdate,
    dismissUpdate,
  };
}
