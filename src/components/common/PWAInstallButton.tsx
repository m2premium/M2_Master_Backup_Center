import React from 'react';
import { Download, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useM2Language } from '../../hooks/useM2Language';
import { m2UiSoundService } from '../../services/m2UiSoundService';

interface PWAInstallButtonProps {
  skinAccentClass?: string;
}

/**
 * Header shortcut wired directly to the single unified M2InstallAppModal
 * (zero duplicate installation modals or listeners).
 */
export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  skinAccentClass,
}) => {
  const { isInstallable, isInstalled, isIOS, updateAvailable, openInstallModal } =
    usePWAInstall();
  const { t } = useM2Language();

  if (isInstalled && !updateAvailable) {
    return null;
  }

  const buttonId = isIOS && !isInstallable ? 'btn-pwa-ios-install' : 'btn-pwa-install';
  const Icon = isIOS && !isInstallable ? Smartphone : Download;
  const label = updateAvailable ? t('installCenter.updateAvailableLabel') : t('pwa.installApp');

  return (
    <button
      type="button"
      id={buttonId}
      data-testid={buttonId}
      onClick={() => {
        m2UiSoundService.playClick(true);
        openInstallModal();
      }}
      className={
        skinAccentClass ||
        'h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl border border-amber-400/50 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0'
      }
      title={label}
      aria-label={label}
    >
      <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
      <span className="hidden md:inline">
        {updateAvailable ? 'Update' : t('pwa.installShort')}
      </span>
      {updateAvailable && (
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
      )}
    </button>
  );
};
