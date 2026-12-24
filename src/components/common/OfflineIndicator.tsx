import React, { useEffect, useRef, useState } from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { useM2Language } from '../../hooks/useM2Language';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { t } = useM2Language();
  const [showRestored, setShowRestored] = useState(false);
  const wasOfflineRef = useRef(false);

  useEffect(() => {
    if (!isOnline) {
      wasOfflineRef.current = true;
      setShowRestored(false);
    } else if (wasOfflineRef.current) {
      wasOfflineRef.current = false;
      setShowRestored(true);
      const timer = setTimeout(() => setShowRestored(false), 3500);
      return () => clearTimeout(timer);
    }
  }, [isOnline]);

  if (!isOnline) {
    return (
      <div
        role="status"
        aria-live="polite"
        data-testid="m2-offline-indicator"
        className="fixed bottom-4 left-4 z-[99990] flex items-center gap-2 rounded-xl border border-amber-400/50 bg-[#1a1105]/95 px-3.5 py-2 text-xs font-mono font-semibold text-amber-200 shadow-2xl backdrop-blur-md"
      >
        <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0 animate-pulse" />
        <span>{t('offline.banner')}</span>
      </div>
    );
  }

  if (showRestored) {
    return (
      <div
        role="status"
        aria-live="polite"
        data-testid="m2-online-restored-indicator"
        className="fixed bottom-4 left-4 z-[99990] flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-950/95 px-3.5 py-2 text-xs font-mono font-semibold text-emerald-200 shadow-2xl backdrop-blur-md"
      >
        <Wifi className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span>{t('online.restored')}</span>
      </div>
    );
  }

  return null;
};
