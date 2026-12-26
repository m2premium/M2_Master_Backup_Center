import React, { useState, useEffect } from 'react';
import { Database, Download, RefreshCw, Sparkles, Sliders, Wifi, WifiOff, RotateCcw } from 'lucide-react';
import { SystemHealthMetrics, DatabaseConfig, NavigationGroup, WorkspaceWindow } from '../types';
import { offlineSyncService } from '../services/m2OfflineSyncService';
import { OfflineSyncState } from '../types/offlineSync';
import { m2FloatingControlEngine } from '../services/m2FloatingControlEngine';
import { m2ModuleSkinControllerService } from '../services/m2ModuleSkinControllerService';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface EnterpriseStatusBarProps {
  metrics: SystemHealthMetrics;
  databaseConfigs: DatabaseConfig[];
  activeTab: string;
  navigationGroups?: NavigationGroup[];
  windows?: WorkspaceWindow[];
  setActiveTab?: (tab: string) => void;
}

export const EnterpriseStatusBar: React.FC<EnterpriseStatusBarProps> = ({
  metrics,
  databaseConfigs,
  activeTab,
  setActiveTab,
}) => {
  const primaryDb = databaseConfigs.find((d) => d.isPrimary) || databaseConfigs[0];
  const [offlineState, setOfflineState] = useState<OfflineSyncState>(offlineSyncService.getState());
  const [isJarvis, setIsJarvis] = useState<boolean>(() =>
    m2ModuleSkinControllerService.isJarvisActive()
  );
  const { currentVersion, bottomIndicator, openInstallModal } = usePWAInstall();

  useEffect(() => {
    const unsub = offlineSyncService.subscribe((s) => setOfflineState(s));
    return unsub;
  }, []);

  useEffect(() => {
    setIsJarvis(m2ModuleSkinControllerService.isJarvisActive());
    const unsubSkin = m2ModuleSkinControllerService.subscribe(() => {
      setIsJarvis(m2ModuleSkinControllerService.isJarvisActive());
    });
    return unsubSkin;
  }, []);

  return (
    <footer
      id="m2-global-bottom-status-bar"
      className="m2-global-bottom-status-bar sticky bottom-0 z-40 shrink-0 h-9 w-full px-2 sm:px-4 flex items-center justify-between gap-2 overflow-hidden text-[10px] sm:text-[11px] font-mono select-none backdrop-blur-xl bg-gradient-to-r from-rose-950/95 via-red-950/90 to-rose-950/95 border-t-2 border-rose-500/80 text-rose-100 shadow-[0_-4px_24px_rgba(244,63,94,0.35)] transition-all"
    >
      {/* Left Status Indicators */}
      <div className="flex items-center gap-2 sm:gap-4 min-w-0">
        {/* System Health with Supercharged High-Visibility Pulsing Node */}
        <div className="flex items-center gap-1.5 sm:gap-2 text-rose-100 shrink-0">
          <span className="relative flex h-3.5 w-3.5 items-center justify-center shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-95 duration-1000" />
            <span className="absolute inline-flex h-5 w-5 rounded-full bg-emerald-500/35 animate-pulse" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,1)] ring-2 ring-emerald-200/80" />
          </span>
          <span className="hidden sm:inline font-bold text-rose-200">KERNEL:</span>
          <span className="text-emerald-300 font-bold drop-shadow-[0_0_8px_rgba(52,211,153,0.7)]">{metrics.status}</span>
        </div>

        <span className="text-rose-700/80 shrink-0">|</span>

        {/* Database Status */}
        {primaryDb && (
          <div className="hidden sm:flex items-center gap-1.5">
            <Database className="h-3 w-3 text-rose-300" />
            <span className="text-rose-300/80">DB:</span>
            <span className="text-rose-100 font-medium">{primaryDb.provider}</span>
            <span className="text-emerald-300 font-bold drop-shadow-[0_0_6px_rgba(52,211,153,0.5)]">({primaryDb.latencyMs}ms)</span>
          </div>
        )}

        <span className="hidden sm:inline text-rose-700/80">|</span>

        {/* Offline & Sync Status */}
        <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
          {offlineState.isSimulatedOffline || !offlineState.isOnline ? (
            <>
              <WifiOff className="h-3.5 w-3.5 text-amber-300 animate-pulse drop-shadow-[0_0_8px_rgba(252,211,77,0.8)] shrink-0" />
              <span className="hidden sm:inline text-rose-300/80">OFFLINE:</span>
              <span className="text-amber-300 font-semibold drop-shadow-[0_0_6px_rgba(252,211,77,0.5)] truncate">
                <span className="sm:hidden">Vault</span>
                <span className="hidden sm:inline">Local Vault Mode</span>
              </span>
            </>
          ) : offlineState.syncStatus === 'SYNCING' ? (
            <>
              <RefreshCw className="h-3.5 w-3.5 text-rose-300 animate-spin shrink-0" />
              <span className="text-rose-200 font-semibold truncate">Syncing...</span>
            </>
          ) : (
            <>
              <span className="relative flex h-2.5 w-2.5 items-center justify-center shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-90 duration-1000" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,1)]" />
              </span>
              <Wifi className="h-3 w-3 text-emerald-300 shrink-0" />
              <span className="hidden sm:inline text-rose-300/80">SYNC:</span>
              <span className="text-emerald-300 font-semibold drop-shadow-[0_0_6px_rgba(52,211,153,0.5)] truncate">
                <span className="sm:hidden">Sync</span>
                <span className="hidden sm:inline">Server Authoritative</span>
              </span>
            </>
          )}
        </div>

        <span className="hidden lg:inline text-rose-700/80">|</span>

        {/* AI Engine Status with High-Visibility Pulsing Node */}
        <div className="hidden lg:flex items-center gap-2">
          <span className="relative flex h-3 w-3 items-center justify-center shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-95 duration-1000" />
            <span className="absolute inline-flex h-4 w-4 rounded-full bg-rose-500/35 animate-pulse" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-300 shadow-[0_0_12px_rgba(244,63,94,1)] ring-1 ring-rose-200" />
          </span>
          <Sparkles className="h-3.5 w-3.5 text-rose-300 animate-pulse drop-shadow-[0_0_8px_rgba(244,63,94,0.8)]" />
          <span className="text-rose-300/80">AI ENGINE:</span>
          <span className="text-rose-100 font-bold drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]">Gemini 3.6 Flash ONLINE</span>
        </div>
      </div>

      {/* Right Platform Version & Current Workspace in Red Theme */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Global Reset Floating Controls Option */}
        <button
          onClick={() => m2FloatingControlEngine.resetAllPositions()}
          className="hidden md:flex items-center gap-1 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-600/70 hover:border-rose-400 px-2 py-0.5 text-[10px] text-rose-200 hover:text-white transition-all cursor-pointer shadow-sm active:scale-95"
          title="Reset floating widgets (Player, Alpha) to default positions"
        >
          <RotateCcw className="h-2.5 w-2.5 text-rose-300" />
          <span>Reset Float</span>
        </button>

        <span className="hidden md:inline text-rose-700/80">|</span>

        {/* Permanent Universal Install App & Update Center Entry */}
        <button
          type="button"
          id="btn-bottom-install-app"
          data-testid="btn-bottom-install-app"
          onClick={() => openInstallModal()}
          className={`flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-bold transition-all cursor-pointer shadow-sm active:scale-95 shrink-0 ${
            bottomIndicator.tone === 'update'
              ? 'bg-emerald-950/90 hover:bg-emerald-900 border-emerald-400/80 text-emerald-200'
              : bottomIndicator.tone === 'busy'
              ? 'bg-amber-950/90 border-amber-400/70 text-amber-200'
              : 'bg-rose-950/90 hover:bg-rose-900 border-rose-500/80 hover:border-rose-300 text-rose-100'
          }`}
          title="Install App & Update Center"
          aria-label={
            bottomIndicator.badgeText
              ? `${bottomIndicator.label} - ${bottomIndicator.badgeText}`
              : bottomIndicator.label
          }
        >
          {bottomIndicator.tone === 'busy' ? (
            <RefreshCw className="h-3 w-3 animate-spin shrink-0" />
          ) : (
            <Download className="h-3 w-3 shrink-0" />
          )}
          <span className="whitespace-nowrap">{bottomIndicator.label}</span>
          {bottomIndicator.badgeText && (
            <span className="hidden sm:inline-flex items-center gap-1 rounded bg-emerald-400/20 border border-emerald-300/60 px-1 text-[9px] font-black uppercase text-emerald-200 leading-tight">
              {bottomIndicator.showDot && (
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
              )}
              {bottomIndicator.badgeText}
            </span>
          )}
          {bottomIndicator.showDot && bottomIndicator.badgeText && (
            <span className="sm:hidden h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse shrink-0" />
          )}
        </button>

        <span className="hidden sm:inline text-rose-700/80">|</span>

        <button
          onClick={() => setActiveTab?.('advanced-system')}
          className="hidden sm:flex items-center gap-1 sm:gap-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-600/70 hover:border-rose-400 px-2 sm:px-2.5 py-0.5 text-[10px] text-left transition-all cursor-pointer group shadow-sm active:scale-95"
          title="Open Advanced & System Information Center"
        >
          <Sliders className="h-3 w-3 text-rose-300 group-hover:rotate-90 transition-transform shrink-0" />
          <span className="hidden md:inline text-rose-300/80">WORKSPACE:</span>
          <span className="text-rose-100 font-bold capitalize drop-shadow-sm max-w-[78px] sm:max-w-none truncate">{activeTab}</span>
        </button>

        <span className="hidden sm:inline text-rose-700/80">|</span>

        <button
          onClick={() => setActiveTab?.('advanced-system')}
          className="hidden xs:flex sm:flex items-center gap-1 sm:gap-1.5 text-rose-200 hover:text-white transition-colors cursor-pointer shrink-0"
          title="M2 Master Ecosystem Solutions Advanced & System Information"
        >
          <span className="font-black text-rose-100 drop-shadow-[0_0_10px_rgba(244,63,94,0.7)]">M2</span>
          <span className="hidden md:inline font-black text-rose-100 drop-shadow-[0_0_10px_rgba(244,63,94,0.7)]">ECOSYSTEM SOLUTIONS</span>
          <span className="text-rose-300 font-bold text-[10px]">V{currentVersion}</span>
        </button>
      </div>
    </footer>
  );
};
