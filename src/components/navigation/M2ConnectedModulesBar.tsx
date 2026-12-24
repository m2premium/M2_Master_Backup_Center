// src/components/navigation/M2ConnectedModulesBar.tsx
import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowLeftRight, ArrowRight, Share2 } from 'lucide-react';
import {
  ConnectedPeerLink,
  m2PeerModuleBridgeService,
  PeerHopState,
} from '../../services/m2PeerModuleBridgeService';

interface M2ConnectedModulesBarProps {
  activeTab: string;
  onNavigateTab: (tab: string) => void;
}

/**
 * Rendered directly inside the active module workspace (completely independent of M2GlobalModuleHeader).
 * Enables 1-click direct navigation to any connected sibling module sharing data/integrations
 * as well as instant Return / Forward toggling between connected peers.
 */
export const M2ConnectedModulesBar: React.FC<M2ConnectedModulesBarProps> = ({
  activeTab,
  onNavigateTab,
}) => {
  const [hopState, setHopState] = useState<PeerHopState>(() =>
    m2PeerModuleBridgeService.getHopState(activeTab)
  );

  useEffect(() => {
    setHopState(m2PeerModuleBridgeService.getHopState(activeTab));
    return m2PeerModuleBridgeService.subscribe(() => {
      setHopState(m2PeerModuleBridgeService.getHopState(activeTab));
    });
  }, [activeTab]);

  const peers: ConnectedPeerLink[] = m2PeerModuleBridgeService.getConnectedPeers(activeTab);

  if (
    peers.length === 0 &&
    !hopState.previousPeer &&
    !hopState.forwardPeer
  ) {
    return null;
  }

  return (
    <nav
      aria-label="Direct Connected Peer Modules"
      data-testid="m2-connected-peer-bar"
      className="mx-0 sm:mx-2 lg:mx-4 mt-2 sm:mt-3 mb-1 px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl bg-slate-900/85 border border-indigo-500/30 shadow-md flex flex-col gap-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-[10px] font-mono font-bold text-indigo-300 uppercase tracking-wide shrink-0">
            <Share2 className="w-3 h-3" />
            Direct Peer Bridge
          </span>
          <span className="text-[11px] font-mono text-slate-400 truncate">
            {m2PeerModuleBridgeService.getTabDisplayName(activeTab)} • {peers.length} connected module{peers.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* Bidirectional Return & Forward Swap Controls */}
        {(hopState.previousPeer || hopState.forwardPeer) && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {hopState.previousPeer && (
              <button
                type="button"
                data-testid="m2-peer-return-btn"
                onClick={() => m2PeerModuleBridgeService.returnToPreviousPeer(activeTab, onNavigateTab)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-200 text-[11px] font-mono font-semibold transition cursor-pointer"
                title={`Return directly to ${hopState.previousPeer.moduleName}`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to {hopState.previousPeer.moduleName}</span>
              </button>
            )}

            {hopState.forwardPeer && (
              <button
                type="button"
                data-testid="m2-peer-forward-btn"
                onClick={() => m2PeerModuleBridgeService.goForwardPeer(activeTab, onNavigateTab)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-200 text-[11px] font-mono font-semibold transition cursor-pointer"
                title={`Go back to ${hopState.forwardPeer.moduleName}`}
              >
                <ArrowLeftRight className="w-3 h-3" />
                <span>Back to {hopState.forwardPeer.moduleName}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Connected Sibling Chips */}
      {peers.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 custom-scrollbar">
          {peers.map((peer) => {
            const isRecentPeer = hopState.previousPeer?.tab === peer.targetTab;
            return (
              <button
                key={peer.targetTab}
                type="button"
                data-testid={`m2-peer-chip-${peer.targetTab}`}
                onClick={() =>
                  m2PeerModuleBridgeService.jumpToPeer(
                    activeTab,
                    peer.targetTab,
                    peer.sharedChannel,
                    onNavigateTab
                  )
                }
                className={`group shrink-0 text-left px-2.5 py-1.5 rounded-xl border transition cursor-pointer flex items-center gap-2 ${
                  isRecentPeer
                    ? 'bg-indigo-950/60 border-indigo-400/50 text-indigo-100'
                    : 'bg-slate-950/80 hover:bg-slate-800/90 border-slate-800 hover:border-indigo-500/40 text-slate-200'
                }`}
                title={`${peer.moduleName} (${peer.moduleId}) — ${peer.sharedChannel}`}
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold leading-tight flex items-center gap-1">
                    <span className="truncate max-w-[160px]">{peer.moduleName}</span>
                    <ArrowRight className="w-3 h-3 text-indigo-400 opacity-70 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <div className="text-[9px] font-mono text-slate-400 truncate max-w-[185px]">
                    {peer.sharedChannel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </nav>
  );
};
