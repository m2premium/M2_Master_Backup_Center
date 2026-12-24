// src/components/neural/NieTrainingOptimizationTab.tsx
import React, { useState } from 'react';
import {
  Activity,
  RefreshCw,
  BookmarkCheck,
  CheckCircle2,
  TrendingUp,
  Cpu,
  Sliders,
  ShieldCheck,
  Plus,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  m2TrainingOptimizationEngine,
  m2NeuralIntelligenceEngine,
} from '../../services/m2NeuralIntelligenceEngine';
import {
  ModelCheckpoint,
  ModelVersionRecord,
  TrainingEpochMetrics,
} from '../../types/m2NeuralIntelligenceTypes';

export const NieTrainingOptimizationTab: React.FC = () => {
  const [history, setHistory] = useState<TrainingEpochMetrics[]>(() =>
    m2TrainingOptimizationEngine.getTrainingHistory()
  );
  const [checkpoints, setCheckpoints] = useState<ModelCheckpoint[]>(() =>
    m2TrainingOptimizationEngine.getCheckpoints()
  );
  const [versions, setVersions] = useState<ModelVersionRecord[]>(() =>
    m2TrainingOptimizationEngine.getVersions()
  );
  const [optimizer, setOptimizer] = useState(() =>
    m2TrainingOptimizationEngine.getOptimizerState()
  );

  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [newVersionInput, setNewVersionInput] = useState<string>('1.5.0');
  const [newVersionDesc, setNewVersionDesc] = useState<string>(
    'Optimized multi-head attention with improved gradient normalization and evaluation gate.'
  );

  const handleRunEpoch = () => {
    setIsTraining(true);
    setTimeout(() => {
      m2NeuralIntelligenceEngine.executeTrainingEpoch(32);
      setHistory(m2TrainingOptimizationEngine.getTrainingHistory());
      setOptimizer(m2TrainingOptimizationEngine.getOptimizerState());
      setIsTraining(false);
    }, 400);
  };

  const handleCreateCheckpoint = () => {
    const latestMetrics = history[history.length - 1];
    const cp = m2TrainingOptimizationEngine.createCheckpoint(
      'm2-deep-transformer-v1',
      `1.4.${history.length}`,
      842000,
      latestMetrics?.loss || 0.16,
      latestMetrics?.accuracy || 96.4,
      'User-initiated checkpoint from active training pipeline.'
    );
    setCheckpoints(m2TrainingOptimizationEngine.getCheckpoints());
  };

  const handleRegisterVersion = () => {
    if (!newVersionInput) return;
    const latest = history[history.length - 1];
    m2TrainingOptimizationEngine.registerModelVersion(
      newVersionInput,
      'm2-deep-transformer-v1',
      latest?.accuracy || 96.5,
      newVersionDesc
    );
    setVersions(m2TrainingOptimizationEngine.getVersions());
    setNewVersionInput('');
  };

  const latest = history[history.length - 1];

  return (
    <div className="space-y-6">
      {/* 1. Header Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0b1222] p-4 rounded-2xl border border-cyan-500/20 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>CURRENT LOSS</span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-xl font-black text-cyan-300 mt-1">
            {latest?.loss.toFixed(4) || '0.1824'}
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
            Validation Loss: {latest?.validationLoss.toFixed(4) || '0.1940'}
          </div>
        </div>

        <div className="bg-[#0b1222] p-4 rounded-2xl border border-emerald-500/20 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>MODEL ACCURACY</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-black text-emerald-300 mt-1">
            {latest?.accuracy.toFixed(1) || '96.4'}%
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
            Target Benchmark: 95.0%
          </div>
        </div>

        <div className="bg-[#0b1222] p-4 rounded-2xl border border-purple-500/20 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>OPTIMIZER</span>
            <Sliders className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xl font-black text-purple-300 mt-1">
            {optimizer.type}
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
            LR: {optimizer.learningRate} | Clip: {optimizer.gradientClipNorm}
          </div>
        </div>

        <div className="bg-[#0b1222] p-4 rounded-2xl border border-amber-500/20 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>ACTIVE VERSION</span>
            <BookmarkCheck className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-black text-amber-300 mt-1">
            v{versions[0]?.version || '1.4.2'}
          </div>
          <div className="text-[10px] text-emerald-400 font-mono mt-0.5 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Evaluation Gate Certified
          </div>
        </div>
      </div>

      {/* 2. Training Epoch Runner & Loss History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#0b1222] p-5 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-extrabold text-white">
                Backpropagation & Optimization Pipeline
              </h3>
            </div>
            <motion.button
              type="button"
              onClick={handleRunEpoch}
              disabled={isTraining}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 text-white font-mono text-xs font-bold shadow cursor-pointer transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTraining ? 'animate-spin' : ''}`} />
              <span>Execute Epoch</span>
            </motion.button>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Simulate gradient backpropagation pass across 842,000 parameters with Adam momentum adjustment, gradient norm clipping, and loss convergence tracking.
          </p>

          {/* Loss & Accuracy Table */}
          <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden">
            <div className="grid grid-cols-6 p-2.5 text-[10px] font-mono text-slate-400 bg-slate-900 border-b border-slate-800 uppercase">
              <span>Epoch</span>
              <span>Loss</span>
              <span>Accuracy</span>
              <span>Grad Norm</span>
              <span>Perplexity</span>
              <span className="text-right">Latency</span>
            </div>
            <div className="max-h-[260px] overflow-y-auto divide-y divide-slate-850">
              {history.slice().reverse().map((h, i) => (
                <div
                  key={i}
                  className="grid grid-cols-6 p-2.5 text-xs font-mono items-center hover:bg-slate-900/50"
                >
                  <span className="font-bold text-cyan-400">#{h.epoch}</span>
                  <span className="text-slate-200">{h.loss.toFixed(4)}</span>
                  <span className="text-emerald-400 font-bold">{h.accuracy.toFixed(1)}%</span>
                  <span className="text-slate-400">{h.gradientNorm.toFixed(4)}</span>
                  <span className="text-purple-300">{h.perplexity.toFixed(3)}</span>
                  <span className="text-slate-400 text-right">{h.durationMs}ms</span>
                </div>
              ))}
            </div>
          </div>

          {/* Optimizer Configuration Controls */}
          <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400">OPTIMIZER ALGORITHM</label>
              <select
                value={optimizer.type}
                onChange={(e) => {
                  m2TrainingOptimizationEngine.setOptimizerType(e.target.value as any);
                  setOptimizer(m2TrainingOptimizationEngine.getOptimizerState());
                }}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 px-3 py-2 rounded-xl"
              >
                <option value="ADAM">Adam (Adaptive Moment)</option>
                <option value="SGD_MOMENTUM">SGD with Momentum (0.9)</option>
                <option value="RMSPROP">RMSprop</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400">LEARNING RATE</label>
              <select
                value={optimizer.learningRate}
                onChange={(e) => {
                  m2TrainingOptimizationEngine.setLearningRate(Number(e.target.value));
                  setOptimizer(m2TrainingOptimizationEngine.getOptimizerState());
                }}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 px-3 py-2 rounded-xl"
              >
                <option value="0.005">0.005 (Fast Warmup)</option>
                <option value="0.0015">0.0015 (Standard)</option>
                <option value="0.0005">0.0005 (Fine-Tune)</option>
                <option value="0.0001">0.0001 (Conservative)</option>
              </select>
            </div>

            <div className="space-y-1 flex flex-col justify-end">
              <button
                type="button"
                onClick={handleCreateCheckpoint}
                className="w-full flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold px-3 py-2 rounded-xl border border-slate-700 cursor-pointer transition-all"
              >
                <BookmarkCheck className="w-3.5 h-3.5" />
                <span>Save Checkpoint</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Checkpoints & Model Versioning */}
        <div className="lg:col-span-5 bg-[#0b1222] p-5 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookmarkCheck className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-extrabold text-white">
                Checkpoints & Version Registry
              </h3>
            </div>
            <span className="text-[10px] font-mono text-purple-300 bg-purple-950 px-2.5 py-0.5 rounded-full border border-purple-500/30">
              {checkpoints.length} Checkpoints
            </span>
          </div>

          {/* Model Checkpoint List */}
          <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
            {checkpoints.map((cp) => (
              <div
                key={cp.checkpointId}
                className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs font-mono space-y-1"
              >
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white">v{cp.version}</span>
                  <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
                    {cp.accuracy.toFixed(1)}% Acc
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  Digest: {cp.weightsDigestSha256.slice(0, 24)}...
                </div>
                <div className="text-[10px] text-slate-500">
                  {new Date(cp.createdAt).toLocaleTimeString()} • Epoch #{cp.epoch}
                </div>
              </div>
            ))}
          </div>

          {/* Register New Version */}
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-3">
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-cyan-400" />
              <span>Promote to Model Version</span>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <input
                type="text"
                value={newVersionInput}
                onChange={(e) => setNewVersionInput(e.target.value)}
                placeholder="Version tag (e.g. 1.5.0)"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-200"
              />
              <input
                type="text"
                value={newVersionDesc}
                onChange={(e) => setNewVersionDesc(e.target.value)}
                placeholder="Change description"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-200"
              />
              <button
                type="button"
                onClick={handleRegisterVersion}
                className="w-full flex items-center justify-center gap-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold py-1.5 rounded-xl cursor-pointer transition-all"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Certify & Deploy Version</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
