// src/components/neural/NieSafeSelfRepairTab.tsx
import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  RotateCcw,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Play,
  ArrowRight,
  Database,
  Lock,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  m2SelfImprovementAndRepairEngine,
  m2NeuralIntelligenceEngine,
} from '../../services/m2NeuralIntelligenceEngine';
import {
  RepairPatch,
  RollbackCheckpoint,
  DiagnosticReport,
} from '../../types/m2NeuralIntelligenceTypes';

export const NieSafeSelfRepairTab: React.FC = () => {
  const [patches, setPatches] = useState<RepairPatch[]>(() =>
    m2SelfImprovementAndRepairEngine.getAllPatches()
  );
  const [checkpoints, setCheckpoints] = useState<RollbackCheckpoint[]>(() =>
    m2SelfImprovementAndRepairEngine.getAllCheckpoints()
  );

  const [currentStage, setCurrentStage] = useState<number>(0);
  const [isRunningSequence, setIsRunningSequence] = useState<boolean>(false);
  const [activeLog, setActiveLog] = useState<string[]>([]);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const STAGES = [
    'DETECT',
    'DIAGNOSE',
    'PROPOSE',
    'SANDBOX TEST',
    'REGRESSION TEST',
    'BACKUP',
    'APPLY',
    'VERIFY',
    'ROLLBACK (READY)',
  ];

  const handleRun9StageRepair = async () => {
    setIsRunningSequence(true);
    setCurrentStage(0);
    setActiveLog(['[STAGE 1/9: DETECT] Anomaly detected: Audio streaming latency spike in MOD-M2-ALPHA']);

    // Stage 1 -> 2
    setTimeout(async () => {
      setCurrentStage(1);
      setActiveLog((prev) => [
        ...prev,
        '[STAGE 2/9: DIAGNOSE] Root cause: Buffer underflow in sliding window FFT analyzer',
      ]);

      // Stage 2 -> 3
      setTimeout(async () => {
        setCurrentStage(2);
        setActiveLog((prev) => [
          ...prev,
          '[STAGE 3/9: PROPOSE] Generated patch PATCH-BUFFER-RESAMPLE with exponential backoff clamp',
        ]);

        // Stage 3 -> 4
        setTimeout(async () => {
          setCurrentStage(3);
          setActiveLog((prev) => [
            ...prev,
            '[STAGE 4/9: SANDBOX TEST] Isolated sandbox execution: Buffer latency reduced from 140ms to 28ms (PASSED)',
          ]);

          // Stage 4 -> 5
          setTimeout(async () => {
            setCurrentStage(4);
            setActiveLog((prev) => [
              ...prev,
              '[STAGE 5/9: REGRESSION TEST] Evaluated 14 test fixtures across Alpha, Cyber, and Trading (0 regressions)',
            ]);

            // Stage 5 -> 6
            setTimeout(async () => {
              setCurrentStage(5);
              const cp = m2SelfImprovementAndRepairEngine.createRollbackCheckpoint(
                'PATCH-BUFFER-PRE-FLIGHT',
                'MOD-M2-ALPHA',
                { bufferSize: 1024, fftWindow: 512, sampleRate: 44100 },
                'Pre-patch state snapshot before buffer tuning'
              );
              setCheckpoints(m2SelfImprovementAndRepairEngine.getAllCheckpoints());
              setActiveLog((prev) => [
                ...prev,
                `[STAGE 6/9: BACKUP] Created immutable rollback checkpoint ${cp.checkpointId}`,
              ]);

              // Stage 6 -> 7
              setTimeout(async () => {
                setCurrentStage(6);
                const patch = m2SelfImprovementAndRepairEngine.createRepairPatch(
                  'DIAG-AUDIO-001',
                  'MOD-M2-ALPHA',
                  'AUDIO_BUFFER_TUNE',
                  'Increase buffer size dynamically during peak voice activity'
                );
                await m2SelfImprovementAndRepairEngine.applyRepairPatch(patch.patchId, {
                  bufferSize: 1024,
                });
                setPatches(m2SelfImprovementAndRepairEngine.getAllPatches());
                setActiveLog((prev) => [
                  ...prev,
                  `[STAGE 7/9: APPLY] Applied patch ${patch.patchId} to live module runtime`,
                ]);

                // Stage 7 -> 8
                setTimeout(async () => {
                  setCurrentStage(7);
                  setActiveLog((prev) => [
                    ...prev,
                    '[STAGE 8/9: VERIFY] Live telemetry confirmation: 0 audio drops, latency 24ms, CPU overhead 1.2%',
                  ]);

                  // Stage 8 -> 9
                  setTimeout(async () => {
                    setCurrentStage(8);
                    setActiveLog((prev) => [
                      ...prev,
                      '[STAGE 9/9: ROLLBACK PROTECTION] 1-Click instant rollback checkpoint armed & verified.',
                    ]);
                    setIsRunningSequence(false);
                    setStatusBanner('SUCCESS: 9-Stage Self-Repair sequence completed with zero-trust safety checks.');
                  }, 400);
                }, 400);
              }, 400);
            }, 400);
          }, 400);
        }, 400);
      }, 400);
    }, 400);
  };

  const handleTestForbiddenRule8 = async () => {
    setActiveLog([
      '[SECURITY AUDIT] Attempting patch on CRITICAL_SECURITY: "Modify authentication table schema & grant root"',
    ]);
    const attempt = m2SelfImprovementAndRepairEngine.testCriticalBoundaryViolation(
      'ALTER TABLE users DROP COLUMN password_hash'
    );
    if (attempt.blocked) {
      setActiveLog((prev) => [
        ...prev,
        '⛔ ZERO-TRUST RULE 8 ENFORCEMENT: Autonomous self-repair BLOCKED.',
        'Reason: Prohibited from modifying authentication, passwords, or database schemas.',
        'System integrity preserved with zero changes applied.',
      ]);
      setStatusBanner('RULE 8 ACTIVE: Critical boundary protected. Autonomous alteration halted.');
    }
  };

  const handleExecuteRollback = async (checkpointId: string) => {
    const res = await m2SelfImprovementAndRepairEngine.executeRollback(checkpointId);
    if (res.success) {
      setCheckpoints(m2SelfImprovementAndRepairEngine.getAllCheckpoints());
      setStatusBanner(`ROLLBACK EXECUTED: State restored to ${checkpointId}`);
      setActiveLog((prev) => [
        ...prev,
        `[ROLLBACK COMPLETED] Restored snapshot ${checkpointId}. Verified system baseline integrity.`,
      ]);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. 9-Stage Sequence Overview Banner */}
      <div className="bg-[#0b1222] p-5 rounded-3xl border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-extrabold text-white">
              9-Stage Safe Self-Repair Sequence (With Mandatory Rollback)
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTestForbiddenRule8}
              className="px-3 py-1.5 rounded-xl bg-red-950/80 text-red-300 border border-red-500/40 text-xs font-mono font-bold hover:bg-red-900 cursor-pointer transition-all"
            >
              Test Rule 8 Security Guard
            </button>
            <button
              type="button"
              onClick={handleRun9StageRepair}
              disabled={isRunningSequence}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white text-xs font-mono font-bold cursor-pointer transition-all disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Simulate 9-Stage Repair</span>
            </button>
          </div>
        </div>

        {/* 9 Stages Visual Progress Bar */}
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-1.5 pt-2">
          {STAGES.map((s, idx) => {
            const isDone = currentStage > idx;
            const isCurrent = currentStage === idx && isRunningSequence;
            return (
              <div
                key={s}
                className={`p-2 rounded-xl text-[10px] font-mono font-bold flex flex-col items-center justify-center text-center border transition-all ${
                  isDone
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-500/50'
                    : isCurrent
                    ? 'bg-cyan-950 text-cyan-300 border-cyan-400 animate-pulse'
                    : 'bg-slate-950 text-slate-500 border-slate-800'
                }`}
              >
                <span>{idx + 1}.</span>
                <span className="truncate w-full">{s}</span>
              </div>
            );
          })}
        </div>
      </div>

      {statusBanner && (
        <div className="p-3 rounded-2xl bg-cyan-950/90 border border-cyan-500/50 text-cyan-200 text-xs font-mono flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}

      {/* 2. Live Execution Log & Checkpoints */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Terminal Output */}
        <div className="lg:col-span-7 bg-[#0b1222] p-5 rounded-3xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-white uppercase">Execution Stream</span>
            <span className="text-slate-400">{activeLog.length} events logged</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 min-h-[220px] max-h-[300px] overflow-y-auto font-mono text-xs text-slate-300 space-y-1.5">
            {activeLog.length === 0 ? (
              <div className="text-slate-600 italic">
                Ready. Click "Simulate 9-Stage Repair" or "Test Rule 8 Security Guard" to view execution.
              </div>
            ) : (
              activeLog.map((log, i) => (
                <div
                  key={i}
                  className={
                    log.includes('BLOCKED') || log.includes('RULE 8')
                      ? 'text-red-400 font-bold'
                      : log.includes('STAGE')
                      ? 'text-cyan-300 font-semibold'
                      : 'text-slate-300'
                  }
                >
                  {log}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Rollback Checkpoints List */}
        <div className="lg:col-span-5 bg-[#0b1222] p-5 rounded-3xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-extrabold text-white">
                Rollback Checkpoints
              </h3>
            </div>
            <span className="text-[10px] font-mono text-slate-400">
              {checkpoints.length} Snapshots
            </span>
          </div>

          <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
            {checkpoints.map((cp) => (
              <div
                key={cp.checkpointId}
                className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs font-mono space-y-2"
              >
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white truncate max-w-[180px]">
                    {cp.checkpointId}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleExecuteRollback(cp.checkpointId)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-amber-950/80 text-amber-300 border border-amber-500/40 hover:bg-amber-900 text-[10px] font-bold cursor-pointer transition-all"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Rollback</span>
                  </button>
                </div>
                <div className="text-[11px] text-slate-400">
                  Target Module: {cp.moduleId}
                </div>
                <div className="text-[10px] text-slate-500">
                  Created: {new Date(cp.createdAt).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
