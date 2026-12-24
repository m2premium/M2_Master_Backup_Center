import React, { useState } from 'react';
import {
  RotateCcw,
  Camera,
  CheckCircle2,
  AlertTriangle,
  History,
  Shield,
  ShieldCheck,
  Download,
  Upload,
  Layers,
  FileCode,
  Lock,
  ArrowRight,
  Sparkles,
  Info,
  Clock,
} from 'lucide-react';
import { CveSnapshotRecord, CveRestorePointRecord } from '../../types';

interface CveSnapshotVaultProps {
  snapshots: CveSnapshotRecord[];
  restorePoints: CveRestorePointRecord[];
  onTriggerSnapshot: () => void;
  onCreateRestorePoint: () => void;
  onRestoreSnapshot: (snapshotId: string) => void;
}

export const CveSnapshotVault: React.FC<CveSnapshotVaultProps> = ({
  snapshots,
  restorePoints,
  onTriggerSnapshot,
  onCreateRestorePoint,
  onRestoreSnapshot,
}) => {
  const [selectedSnapshotId, setSelectedSnapshotId] = useState<string>(snapshots[0]?.snapshotId || '');
  const [activeSubTab, setActiveSubTab] = useState<'restore-points' | 'snapshots'>('restore-points');

  const selectedSnapshot = snapshots.find((s) => s.snapshotId === selectedSnapshotId) || snapshots[0];

  return (
    <div className="space-y-6">
      {/* Top Action & Status Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-black font-mono uppercase tracking-widest bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded border border-purple-500/40">
              SAFETY RECOVERY VAULT
            </span>
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Multi-Point Rollback Active
            </span>
          </div>
          <h2 className="text-xl font-black text-white">Snapshot & Restore Point Vault</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Cryptographically sealed recovery snapshots with zero-latency rollback capability. Every upgrade, mutation, or batch enforcement automatically generates a full backup checkpoint.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onTriggerSnapshot}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
          >
            <Camera className="h-4 w-4 text-purple-400" />
            <span>Create Snapshot</span>
          </button>

          <button
            onClick={onCreateRestorePoint}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Create Restore Point</span>
          </button>
        </div>
      </div>

      {/* Sub-tab switcher */}
      <div className="flex border-b border-slate-800 gap-6 px-1">
        <button
          onClick={() => setActiveSubTab('restore-points')}
          className={`pb-3 text-xs font-bold transition-all flex items-center gap-2 border-b-2 cursor-pointer ${
            activeSubTab === 'restore-points'
              ? 'border-emerald-400 text-emerald-300 font-black'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <RotateCcw className="h-4 w-4" />
          <span>Restore Points ({restorePoints.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('snapshots')}
          className={`pb-3 text-xs font-bold transition-all flex items-center gap-2 border-b-2 cursor-pointer ${
            activeSubTab === 'snapshots'
              ? 'border-purple-400 text-purple-300 font-black'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Camera className="h-4 w-4" />
          <span>Snapshots Timeline ({snapshots.length})</span>
        </button>
      </div>

      {activeSubTab === 'restore-points' ? (
        /* Restore Points View */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {restorePoints.map((rp) => (
            <div
              key={rp.id}
              className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3 relative overflow-hidden"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">
                      {rp.id}
                    </span>
                    <span className="text-[10px] font-mono font-bold bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                      V{rp.version}
                    </span>
                    <span className="text-[9px] font-mono bg-cyan-950/60 text-cyan-300 px-2 py-0.5 rounded border border-cyan-800/60">
                      {rp.type}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white">{rp.name}</h3>
                </div>

                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                  {rp.status}
                </span>
              </div>

              <p className="text-xs text-slate-400">{rp.notes}</p>

              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80 font-mono text-[10px] text-slate-400 space-y-1">
                <div className="flex justify-between">
                  <span>Created At:</span>
                  <span className="text-slate-300">{rp.createdAt}</span>
                </div>
                <div className="flex justify-between">
                  <span>Operator:</span>
                  <span className="text-slate-300">{rp.createdBy}</span>
                </div>
                <div className="flex justify-between">
                  <span>Managed Items:</span>
                  <span className="text-cyan-300">{rp.componentsCount} Components</span>
                </div>
                <div className="flex justify-between truncate">
                  <span>Integrity Hash:</span>
                  <span className="text-slate-500">{rp.hash}</span>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-[11px] font-mono text-purple-400">Ref: {rp.snapshotRefId}</span>
                <button
                  onClick={() => onRestoreSnapshot(rp.snapshotRefId)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Restore Checkpoint</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Snapshots Timeline View */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
              Snapshots History ({snapshots.length})
            </h3>

            <div className="space-y-2.5">
              {snapshots.map((snap) => {
                const isSelected = snap.snapshotId === selectedSnapshotId;
                return (
                  <div
                    key={snap.snapshotId}
                    onClick={() => setSelectedSnapshotId(snap.snapshotId)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-slate-850 border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.15)] ring-1 ring-purple-500/50'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] font-mono font-black text-purple-400 bg-purple-950/60 px-1.5 py-0.5 rounded border border-purple-800/60">
                        {snap.snapshotId}
                      </span>
                      <span className="text-[9px] font-mono bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
                        V{snap.cveVersion}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-white">{snap.operationType}</div>
                    <div className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">{snap.createdReason}</div>

                    <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-800/60 text-[10px] text-slate-500 font-mono">
                      <span>{snap.timestamp}</span>
                      <span className="text-emerald-400">{snap.verificationStatus}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Snapshot Inspector */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
              Snapshot Inspector & Rollback Terminal
            </h3>

            {selectedSnapshot ? (
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-800">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-black text-purple-400">
                        {selectedSnapshot.snapshotId}
                      </span>
                      <span className="text-[10px] font-bold font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                        CVE V{selectedSnapshot.cveVersion}
                      </span>
                    </div>
                    <h4 className="text-base font-black text-white">{selectedSnapshot.operationType} Snapshot</h4>
                    <p className="text-xs text-slate-300 mt-1">{selectedSnapshot.createdReason}</p>
                  </div>

                  <button
                    onClick={() => onRestoreSnapshot(selectedSnapshot.snapshotId)}
                    className="px-3.5 py-2 rounded-xl bg-purple-950/80 hover:bg-purple-900 text-purple-200 border border-purple-600/50 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_0_10px_rgba(168,85,247,0.3)]"
                  >
                    <RotateCcw className="h-4 w-4 text-purple-300" />
                    <span>Rollback to this Snapshot</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                  <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                    <div className="text-[10px] uppercase font-bold text-slate-500">Operation ID</div>
                    <div className="text-slate-200 font-bold mt-1">{selectedSnapshot.operationId}</div>
                  </div>
                  <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                    <div className="text-[10px] uppercase font-bold text-slate-500">Created Timestamp</div>
                    <div className="text-slate-200 font-bold mt-1">{selectedSnapshot.timestamp}</div>
                  </div>
                </div>

                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-mono text-xs">
                  <div className="text-[10px] uppercase font-bold text-slate-500 mb-1">Integrity Checksum (SHA-256)</div>
                  <code className="text-emerald-400 text-[11px] break-all">{selectedSnapshot.integrityChecksum}</code>
                </div>

                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Captured Registry State ({selectedSnapshot.visibilityRegistryState?.length || 0} Components)
                  </div>
                  <div className="max-h-48 overflow-y-auto space-y-1 pr-1 font-mono text-xs">
                    {selectedSnapshot.visibilityRegistryState?.map((c) => (
                      <div
                        key={c.componentId}
                        className="flex items-center justify-between p-2 rounded-lg bg-slate-950/70 border border-slate-800"
                      >
                        <span className="text-slate-300">{c.componentId} • {c.componentName}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded ${
                            c.visibilityStatus === 'VISIBLE' ? 'text-emerald-400' : 'text-slate-500'
                          }`}
                        >
                          {c.visibilityStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};
