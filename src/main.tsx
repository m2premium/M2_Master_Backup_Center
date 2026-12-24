import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';
import { installGlobalRejectionSafety } from './utils/web3SessionManager.ts';
import { initLiquidButton3DEngine } from './utils/liquidButton3DEngine.ts';
import { m2AppInstallAndUpdateService } from './services/m2AppInstallAndUpdateService.ts';

// Initialize CMD-20 safety intercepts for optional MetaMask & runtime WebSocket events
installGlobalRejectionSafety();

// Initialize universal deep Liquid 3D button interaction engine
initLiquidButton3DEngine();

// Initialize shared PWA Install & Update Center listeners
m2AppInstallAndUpdateService.initBrowserListeners();

// Register Progressive Web App Service Worker with safe prompt-based updates (never interrupts unsaved work)
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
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
}

createRoot(document.getElementById('root')!).render(
  <App />
);

