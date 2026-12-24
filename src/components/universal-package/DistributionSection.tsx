// src/components/universal-package/DistributionSection.tsx
// Section: Distribution for Universal Package (Module 23)

import React, { useState } from 'react';
import {
  Share2,
  Server,
  ArrowRightLeft,
  CheckCircle2,
  XCircle,
  Clock,
  Radio,
  Send,
  Plus,
  Shield,
  Layers,
  Sparkles,
} from 'lucide-react';
import {
  M2PackageContainer,
  M2ChildApplication,
  M2UpdateNegotiationProposal,
  M2ParentIdentity,
} from '../../types';

interface DistributionSectionProps {
  packages: M2PackageContainer[];
  childrenApps?: M2ChildApplication[];
  updateProposals?: M2UpdateNegotiationProposal[];
  parentIdentity?: M2ParentIdentity;
  onUpdateProposalDecision?: (
    proposalId: string,
    decision: 'ACCEPTED' | 'REJECTED' | 'DEFERRED'
  ) => void;
  onRegisterChild?: (app: Partial<M2ChildApplication>) => void;
}

export const DistributionSection: React.FC<DistributionSectionProps> = ({
  packages,
  childrenApps = [],
  updateProposals = [],
  parentIdentity,
  onUpdateProposalDecision,
  onRegisterChild,
}) => {
  const [selectedChannel, setSelectedChannel] = useState<'STABLE' | 'CANARY' | 'EDGE' | 'AIR_GAPPED'>('STABLE');
  const [proposalBroadcastNotice, setProposalBroadcastNotice] = useState<string | null>(null);
  const [isBroadcasting, setIsBroadcasting] = useState<boolean>(false);

  const handleBroadcastUpdate = (pkgId: string) => {
    setIsBroadcasting(true);
    setTimeout(() => {
      setIsBroadcasting(false);
      setProposalBroadcastNotice(
        `Update proposal for ${pkgId} successfully broadcasted across all ${childrenApps.length} connected child instances on ${selectedChannel} channel.`
      );
      setTimeout(() => setProposalBroadcastNotice(null), 6000);
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                <Share2 className="w-4 h-4" />
              </span>
              <h2 className="text-base font-mono font-bold text-white tracking-wide">
                TWO-WAY PARENT–CHILD DISTRIBUTION & UPDATE PIPELINE
              </h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                ACTIVE REPLICATION
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Distribute packages to child nodes, negotiate update proposals, and monitor synchronized deployments across network channels.
            </p>
          </div>
        </div>
      </div>

      {proposalBroadcastNotice && (
        <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs font-mono text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{proposalBroadcastNotice}</span>
        </div>
      )}

      {/* Distribution Channels Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {(['STABLE', 'CANARY', 'EDGE', 'AIR_GAPPED'] as const).map((channel) => {
          const isSelected = selectedChannel === channel;
          return (
            <button
              key={channel}
              onClick={() => setSelectedChannel(channel)}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer space-y-1.5 ${
                isSelected
                  ? 'bg-slate-900 border-emerald-400 ring-1 ring-emerald-400/40 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-mono font-black px-2 py-0.5 rounded ${
                    isSelected
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-slate-950 text-emerald-400 border border-slate-800'
                  }`}
                >
                  {channel}
                </span>
                <Radio className={`w-3.5 h-3.5 ${isSelected ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
              </div>
              <p className="text-[11px] font-mono text-slate-400 leading-tight pt-1">
                {channel === 'STABLE'
                  ? 'Production-ready releases passed all 22 audit stages.'
                  : channel === 'CANARY'
                  ? 'Early access releases distributed to 10% test nodes.'
                  : channel === 'EDGE'
                  ? 'Nightly build stream with bleeding-edge features.'
                  : 'Zero-connectivity offline container export archives.'}
              </p>
            </button>
          );
        })}
      </div>

      {/* Two Column Layout: Connected Nodes & Update Negotiations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Connected Child Applications */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-xs font-mono font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-2">
                <Server className="w-3.5 h-3.5 text-emerald-400" />
                Connected Child Applications ({childrenApps.length})
              </h3>
              <span className="text-[10px] font-mono text-slate-500">PARENT NODE READY</span>
            </div>

            <div className="space-y-2.5 max-h-96 overflow-y-auto custom-scrollbar">
              {childrenApps.length === 0 ? (
                <div className="text-xs font-mono text-slate-500 py-6 text-center italic">
                  No child instances currently registered.
                </div>
              ) : (
                childrenApps.map((child) => (
                  <div
                    key={child.childId}
                    className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-white">
                        {child.applicationName || child.childId}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                        {child.registrationStatus}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>ID: {child.childId}</span>
                      <span>Target: v{child.applicationVersion || '1.0.0'}</span>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-900">
                      <span className="text-[10px] font-mono text-slate-500">
                        Status: {child.connectionStatus || 'CONNECTED'}
                      </span>
                      <button
                        disabled={isBroadcasting}
                        onClick={() => handleBroadcastUpdate(packages[0]?.manifest.packageId || 'PKG-LATEST')}
                        className="px-2 py-0.5 rounded bg-slate-900 hover:bg-emerald-950 text-emerald-300 border border-slate-800 text-[10px] font-mono font-bold transition-all cursor-pointer flex items-center gap-1"
                      >
                        <Send className="w-2.5 h-2.5" />
                        Push Package
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Update Proposals & Negotiations */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-xs font-mono font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-2">
                <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-400" />
                Active Update Proposals ({updateProposals.length})
              </h3>
              <span className="text-[10px] font-mono text-slate-500">TWO-WAY PROTOCOL</span>
            </div>

            <div className="space-y-2.5 max-h-96 overflow-y-auto custom-scrollbar">
              {updateProposals.length === 0 ? (
                <div className="text-xs font-mono text-slate-500 py-6 text-center italic">
                  No pending update negotiation proposals.
                </div>
              ) : (
                updateProposals.map((prop) => (
                  <div
                    key={prop.proposalId}
                    className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-cyan-300">
                        {prop.childName || prop.proposalId}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          prop.status === 'ACCEPTED'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                            : prop.status === 'REJECTED'
                            ? 'bg-rose-950 text-rose-300 border border-rose-500/30'
                            : 'bg-amber-950 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {prop.status}
                      </span>
                    </div>

                    <div className="text-[11px] font-mono text-slate-400">
                      Target: {prop.childId} • Current: v{prop.currentVersion} • Available: v{prop.availableVersion}
                    </div>

                    {prop.status === 'PENDING_OWNER_DECISION' && onUpdateProposalDecision && (
                      <div className="flex items-center gap-2 pt-1 border-t border-slate-900">
                        <button
                          onClick={() => onUpdateProposalDecision(prop.proposalId, 'ACCEPTED')}
                          className="flex-1 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          Accept Update
                        </button>
                        <button
                          onClick={() => onUpdateProposalDecision(prop.proposalId, 'REJECTED')}
                          className="flex-1 py-1 rounded bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800 text-[10px] font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1"
                        >
                          <XCircle className="w-3 h-3" />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
