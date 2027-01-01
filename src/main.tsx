import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';
import { installGlobalRejectionSafety } from './utils/web3SessionManager.ts';
import { initLiquidButton3DEngine } from './utils/liquidButton3DEngine.ts';
import { m2AppInstallAndUpdateService } from './services/m2AppInstallAndUpdateService.ts';
import { m2OfflineSyncService } from './services/m2OfflineSyncService.ts';

// Initialize CMD-20 safety intercepts for optional MetaMask & runtime WebSocket events
installGlobalRejectionSafety();

// Initialize universal deep Liquid 3D button interaction engine
initLiquidButton3DEngine();

// Initialize shared PWA Install & Update Center listeners
m2AppInstallAndUpdateService.initBrowserListeners();

// Initialize M2 Invisible Offline-First Engine silently in the background (zero UI)
m2OfflineSyncService.initInvisibleEngine();

// Register Progressive Web App Service Worker ONLY in production builds.
// In dev preview, disable SW caching and clean up any stale dev SW registrations/caches.
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    try {
      const updateSW = registerSW({
        immediate: true,
        onNeedRefresh() {
          m2AppInstallAndUpdateService.notifyServiceWorkerUpdateAvailable();
        },
        onOfflineReady() {
          m2AppInstallAndUpdateService.notifyOfflineReady();
        },
      });
      m2AppInstallAndUpdateService.setServiceWorkerUpdater(updateSW);
    } catch {}
  } else {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => {});
    if ('caches' in window) {
      caches
        .keys()
        .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
        .catch(() => {});
    }
  }
}

createRoot(document.getElementById('root')!).render(
  <App />
);

