// src/components/neural/NieUniversalPerformanceTab.tsx
import React, { useState, useEffect } from 'react';
import {
  Brain,
  Cpu,
  Zap,
  Activity,
  Gauge,
  Layers,
  Sparkles,
  ShieldAlert,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Server,
  Database,
  ArrowRight,
  Terminal,
  Send,
  Sliders,
  Play,
  Flame,
  Check,
  Trash2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  m2NeuralIntelligenceEngine,
  m2UniversalNeuralPipeline,
  m2NeuralPerformanceEngine,
  m2ModelAdapterRegistry,
} from '../../services/m2NeuralIntelligenceEngine';
import {
  UniversalAiPipelineRequest,
  UniversalAiPipelineResult,
  QuantizationMode,
  NeuralCacheStats,
  NieTaskIntent,
  NeuralStreamChunk,
} from '../../types/m2NeuralIntelligenceTypes';

export const NieUniversalPerformanceTab: React.FC = () => {
  // Hardware & Performance State
  const [hardwareProfile, setHardwareProfile] = useState(() =>
    m2NeuralPerformanceEngine.getHardwareProfile()
  );
  const [quantMode, setQuantMode] = useState<QuantizationMode>(() =>
    m2NeuralPerformanceEngine.getActiveQuantization()
  );
  const [cacheStats, setCacheStats] = useState<NeuralCacheStats>(() =>
    m2NeuralPerformanceEngine.getCacheStats()
  );
  const [adapters] = useState(() => m2ModelAdapterRegistry.getAllAdapters());

  // Benchmark State
  const [isBenchmarking, setIsBenchmarking] = useState(false);
  const [benchmarkResults, setBenchmarkResults] = useState<{
    startupLatencyMs: number;
    firstResponseLatencyMs: number;
    tokensPerSecond: number;
    batchThroughputRps: number;
    cacheHitLatencyMs: number;
    memoryUsageEstimateMb: number;
  } | null>(null);

  // Live Pipeline Execution State
  const [prompt, setPrompt] = useState(
    'Analyze system memory hierarchy, compute multi-head attention entropy, and synthesize zero-trust status.'
  );
  const [intent, setIntent] = useState<NieTaskIntent>('REASONING');
  const [securityTier, setSecurityTier] = useState<'STANDARD' | 'ZERO_TRUST_RESTRICTED'>('STANDARD');
  const [preferredModel, setPreferredModel] = useState<string>('AUTO');
  const [useStreaming, setUseStreaming] = useState<boolean>(true);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [pipelineResult, setPipelineResult] = useState<UniversalAiPipelineResult | null>(null);
  const [streamChunks, setStreamChunks] = useState<string[]>([]);

  // Periodic Cache Refresh
  useEffect(() => {
    const interval = setInterval(() => {
      setCacheStats(m2NeuralPerformanceEngine.getCacheStats());
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleQuantChange = (mode: QuantizationMode) => {
    m2NeuralPerformanceEngine.setQuantization(mode);
    setQuantMode(mode);
  };

  const handleClearCache = () => {
    m2NeuralPerformanceEngine.clearCache();
    setCacheStats(m2NeuralPerformanceEngine.getCacheStats());
  };

  const handleRunBenchmark = async () => {
    setIsBenchmarking(true);
    try {
      const results = await m2NeuralPerformanceEngine.runComprehensiveBenchmark();
      setBenchmarkResults(results);
    } catch (err) {
      console.error(err);
    } finally {
      setIsBenchmarking(false);
    }
  };

  const handleExecutePipeline = async () => {
    setIsExecuting(true);
    setPipelineResult(null);
    setStreamChunks([]);

    const req: UniversalAiPipelineRequest = {
      context: {
        moduleId: 'MOD-M2-NEURAL-CONSOLE',
        moduleName: 'Neural Intelligence Console',
        featureKey: 'INTERACTIVE_PIPELINE',
        executionTier: 'CORE',
        environment: 'BROWSER_LOCAL',
        timestamp: new Date().toISOString(),
      },
      prompt,
      intent,
      securityTier: securityTier === 'STANDARD' ? 'STANDARD_CONFIDENTIAL' : 'ZERO_TRUST_RESTRICTED',
      allowTools: true,
      preferredModelId: preferredModel === 'AUTO' ? undefined : preferredModel,
    };

    try {
      if (useStreaming) {
        const result = await m2UniversalNeuralPipeline.executePipeline(req, (chunk: NeuralStreamChunk) => {
          setStreamChunks((prev) => [...prev, chunk.deltaText]);
        });
        setPipelineResult(result);
      } else {
        const result = await m2UniversalNeuralPipeline.executePipeline(req);
        setPipelineResult(result);
      }
    } catch (err: any) {
      console.error('Pipeline execution error:', err);
    } finally {
      setIsExecuting(false);
      setCacheStats(m2NeuralPerformanceEngine.getCacheStats());
    }
  };

  return (
    <div className="space-y-6 select-text">
      {/* ========================================================================= */}
      {/* 1. HARDWARE-AWARE PERFORMANCE & QUANTIZATION BANNER                       */}
      {/* ========================================================================= */}
      <div className="bg-gradient-to-br from-[#0c1427] to-[#070b14] p-6 rounded-3xl border border-cyan-500/30 shadow-2xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-black text-white tracking-tight">
                Universal Neural Performance Engine &amp; Hardware Acceleration
              </h3>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl font-sans">
              Dynamic hardware profiling, mathematical quantization scaling, micro-window batching, and intelligent LRU/LFU memory caching.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleRunBenchmark}
              disabled={isBenchmarking}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-mono text-xs font-bold shadow-lg shadow-cyan-500/20 cursor-pointer transition-all disabled:opacity-50"
            >
              <Activity className={`w-4 h-4 ${isBenchmarking ? 'animate-spin' : ''}`} />
              <span>{isBenchmarking ? 'Running Benchmarks...' : 'Run Benchmark Suite'}</span>
            </button>
          </div>
        </div>

        {/* Hardware Specs & Quantization Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Hardware Specs */}
          <div className="p-4 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-2">
            <div className="text-[11px] font-mono font-bold text-slate-400 uppercase flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-cyan-400" />
              Hardware Detection
            </div>
            <div className="text-sm font-bold text-white font-mono">
              {hardwareProfile.workerConcurrency} Cores · {hardwareProfile.deviceMemoryGb || 8}GB RAM
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-400">
              <Check className="w-3.5 h-3.5" />
              <span>
                {hardwareProfile.webGpuSupported
                  ? 'WebGPU'
                  : hardwareProfile.webGlSupported
                  ? 'WebGL'
                  : hardwareProfile.wasmSimdSupported
                  ? 'WASM SIMD'
                  : 'CPU Engine'}{' '}
                Accelerated
              </span>
            </div>
          </div>

          {/* Quantization Mode Selector */}
          <div className="p-4 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-2">
            <div className="text-[11px] font-mono font-bold text-slate-400 uppercase flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-blue-400" />
                Quantization Mode
              </span>
              <span className="text-[10px] text-cyan-400 font-mono">
                {quantMode === 'INT4'
                  ? '-87.5% mem'
                  : quantMode === 'INT8'
                  ? '-75% mem'
                  : quantMode === 'FP16'
                  ? '-50% mem'
                  : 'Full Precision'}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1 pt-1">
              {(['FP32', 'FP16', 'INT8', 'INT4'] as QuantizationMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleQuantChange(mode)}
                  className={`py-1 rounded text-center text-[10px] font-mono font-bold cursor-pointer transition-all ${
                    quantMode === mode
                      ? 'bg-cyan-500 text-slate-950 shadow-sm'
                      : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Neural Cache Metrics */}
          <div className="p-4 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-2">
            <div className="text-[11px] font-mono font-bold text-slate-400 uppercase flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-amber-400" />
                Neural Cache (LRU)
              </span>
              <button
                type="button"
                onClick={handleClearCache}
                title="Purge Cache"
                className="text-[10px] text-red-400 hover:text-red-300 font-mono cursor-pointer flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </div>
            <div className="text-sm font-bold text-white font-mono">
              {cacheStats.hits} Hits / {cacheStats.misses} Misses ({cacheStats.hitRatioPct}%)
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              Lookup Latency: <span className="text-cyan-300">{cacheStats.avgLookupMs}ms</span> ·{' '}
              {(cacheStats.memoryBytesEstimate / 1024).toFixed(1)} KB
            </div>
          </div>

          {/* Micro-Window Batching */}
          <div className="p-4 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-2">
            <div className="text-[11px] font-mono font-bold text-slate-400 uppercase flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-emerald-400" />
              Micro-Batching Queue
            </div>
            <div className="text-sm font-bold text-white font-mono">
              Max Concurrency: {hardwareProfile.recommendedBatchSize}
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              Window Interval: <span className="text-emerald-300">25ms</span> · Lock-Free
            </div>
          </div>
        </div>

        {/* Live Benchmark Result Cards if executed */}
        {benchmarkResults && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-2xl bg-cyan-950/20 border border-cyan-500/40 space-y-3 font-mono"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Latest Verified Benchmark Metrics
              </span>
              <span className="text-[10px] text-slate-400">Tested in real-time container</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center">
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase">Startup Latency</div>
                <div className="text-base font-black text-cyan-400 mt-0.5">
                  {benchmarkResults.startupLatencyMs}ms
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase">First Response</div>
                <div className="text-base font-black text-blue-400 mt-0.5">
                  {benchmarkResults.firstResponseLatencyMs}ms
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase">Inference Speed</div>
                <div className="text-base font-black text-emerald-400 mt-0.5">
                  {benchmarkResults.tokensPerSecond} tok/s
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase">Batch RPS</div>
                <div className="text-base font-black text-indigo-400 mt-0.5">
                  {benchmarkResults.batchThroughputRps} req/s
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase">Cache Lookup</div>
                <div className="text-base font-black text-amber-400 mt-0.5">
                  {benchmarkResults.cacheHitLatencyMs}ms
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase">Memory Footprint</div>
                <div className="text-base font-black text-rose-400 mt-0.5">
                  {benchmarkResults.memoryUsageEstimateMb} MB
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 2. MODEL-AGNOSTIC ADAPTER REGISTRY & ZERO-TRUST ROUTING                   */}
      {/* ========================================================================= */}
      <div className="bg-[#0b1222] p-5 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
              <Layers className="w-4 h-4 text-cyan-400" />
              Active Model Adapters &amp; Fallback Hierarchy
            </h4>
            <p className="text-xs text-slate-400 font-sans mt-0.5">
              Dynamically routes between online models, local transformer layers, and zero-trust air-gapped fallbacks.
            </p>
          </div>
          <span className="text-xs font-mono text-cyan-400 bg-cyan-950 px-2.5 py-1 rounded-full border border-cyan-800">
            {adapters.length} Registered Adapters
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {adapters.map((adapter) => (
            <div
              key={adapter.adapterId}
              className="p-3.5 rounded-2xl bg-[#070b14] border border-slate-800/80 space-y-2 font-mono hover:border-cyan-500/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white truncate max-w-[150px]">
                  {adapter.name}
                </span>
                <span
                  className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                    adapter.isLocal
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                      : 'bg-blue-950 text-blue-300 border border-blue-500/30'
                  }`}
                >
                  {adapter.isLocal ? 'OFFLINE' : 'ONLINE'}
                </span>
              </div>

              <div className="text-[11px] text-slate-400">
                Provider: <span className="text-slate-200">{adapter.providerType}</span>
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-800/60">
                <span>Est. Latency: {adapter.estimateLatency({} as any)}ms</span>
                <span className="text-cyan-400">Streaming: {adapter.executeStream ? 'YES' : 'NO'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. INTERACTIVE 7-STAGE UNIVERSAL PIPELINE RUNNER                           */}
      {/* ========================================================================= */}
      <div className="bg-[#0b1222] p-5 rounded-3xl border border-slate-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-base font-bold text-white flex items-center gap-2 font-mono">
              <Terminal className="w-4 h-4 text-cyan-400" />
              Universal 7-Stage Neural Pipeline Interactive Console
            </h4>
            <p className="text-xs text-slate-400 font-sans mt-0.5">
              Context Optimization → Neural Analysis → Model Selection → Tool Guard → Execution → Validation → Response
            </p>
          </div>

          {/* Quick Preset Buttons */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              {
                label: 'Entropy Analysis',
                p: 'Compute multi-head attention matrix, calculate Shannon entropy and perplexity uncertainty bounds.',
                i: 'REASONING' as NieTaskIntent,
              },
              {
                label: 'Zero-Trust Audit',
                p: 'Audit security rules, enforce least-privilege boundary, and verify zero credential leakage.',
                i: 'SECURITY_AUDIT' as NieTaskIntent,
              },
              {
                label: 'Synthesis & Code',
                p: 'Synthesize optimal high-throughput micro-batch scheduler logic with lock-free concurrency.',
                i: 'CODE_GENERATION' as NieTaskIntent,
              },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setPrompt(preset.p);
                  setIntent(preset.i);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-[10px] font-mono text-cyan-300 border border-slate-700 cursor-pointer transition-all"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Pipeline Input & Configuration Controls */}
        <div className="space-y-3">
          <div className="relative">
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter neural prompt to process through the universal pipeline..."
              className="w-full bg-[#070b14] border border-slate-700 rounded-2xl p-4 text-xs font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 transition-all resize-y"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#080d1a] p-3 rounded-2xl border border-slate-800 font-mono text-xs">
            <div className="flex items-center gap-4 flex-wrap">
              {/* Intent Selector */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 text-[11px]">Intent:</span>
                <select
                  value={intent}
                  onChange={(e) => setIntent(e.target.value as NieTaskIntent)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-200 text-xs focus:outline-none focus:border-cyan-400 cursor-pointer"
                >
                  <option value="REASONING">REASONING</option>
                  <option value="PLANNING">PLANNING</option>
                  <option value="SECURITY_AUDIT">SECURITY_AUDIT</option>
                  <option value="SELF_HEALING">SELF_HEALING</option>
                  <option value="CODE_GENERATION">CODE_GENERATION</option>
                  <option value="GENERAL_QUERY">GENERAL_QUERY</option>
                </select>
              </div>

              {/* Security Tier */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 text-[11px]">Security Tier:</span>
                <select
                  value={securityTier}
                  onChange={(e) => setSecurityTier(e.target.value as any)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-200 text-xs focus:outline-none focus:border-cyan-400 cursor-pointer"
                >
                  <option value="STANDARD">Standard Enterprise</option>
                  <option value="ZERO_TRUST_RESTRICTED">Zero-Trust Restricted (Air-Gap)</option>
                </select>
              </div>

              {/* Preferred Model */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 text-[11px]">Adapter:</span>
                <select
                  value={preferredModel}
                  onChange={(e) => setPreferredModel(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-200 text-xs focus:outline-none focus:border-cyan-400 cursor-pointer"
                >
                  <option value="AUTO">Auto-Select (Recommended)</option>
                  <option value="GEMINI_FLASH_PRIMARY">Gemini 2.5 Flash</option>
                  <option value="DEEPSEEK_V3_ADAPTER">DeepSeek V3</option>
                  <option value="LOCAL_M2_DEEP_TRANSFORMER">Local Transformer Engine</option>
                  <option value="AIR_GAPPED_FALLBACK_ADAPTER">Air-Gapped Local Rule-Based</option>
                </select>
              </div>

              {/* Streaming Toggle */}
              <label className="flex items-center gap-1.5 text-slate-300 text-[11px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={useStreaming}
                  onChange={(e) => setUseStreaming(e.target.checked)}
                  className="rounded border-slate-700 text-cyan-500 focus:ring-cyan-400 bg-slate-900"
                />
                <span>Enable Live Streaming</span>
              </label>
            </div>

            {/* Execute Button */}
            <button
              type="button"
              onClick={handleExecutePipeline}
              disabled={isExecuting || !prompt.trim()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-mono text-xs font-bold shadow-lg shadow-cyan-500/25 cursor-pointer transition-all disabled:opacity-50"
            >
              <Send className={`w-3.5 h-3.5 ${isExecuting ? 'animate-pulse' : ''}`} />
              <span>{isExecuting ? 'Executing 7 Stages...' : 'Execute Pipeline'}</span>
            </button>
          </div>
        </div>

        {/* Live Streaming Buffer */}
        {isExecuting && streamChunks.length > 0 && (
          <div className="p-4 rounded-2xl bg-[#070b14] border border-cyan-500/40 font-mono text-xs space-y-2">
            <div className="flex items-center gap-2 text-cyan-400 font-bold text-[11px]">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span>Streaming Response...</span>
            </div>
            <p className="text-slate-200 whitespace-pre-wrap leading-relaxed">
              {streamChunks.join('')}
            </p>
          </div>
        )}

        {/* Pipeline Execution Stages Visualization */}
        {pipelineResult && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Summary Banner */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-blue-950/30 to-cyan-950/40 border border-cyan-500/40 font-mono flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white">
                    Pipeline Execution Succeeded via [{pipelineResult.modelUsed}]
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Total Duration: <span className="text-cyan-300">{pipelineResult.totalLatencyMs}ms</span> ·{' '}
                    Speed: <span className="text-emerald-300">{pipelineResult.tokenStats?.speedTokensPerSec || 0} tokens/sec</span> ·{' '}
                    Generated: {pipelineResult.tokenStats?.completionTokens || 0} tokens
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">
                  Entropy: {pipelineResult.uncertainty.entropy} bits
                </span>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded font-bold ${
                    pipelineResult.uncertainty.uncertaintyBand === 'LOW'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                      : pipelineResult.uncertainty.uncertaintyBand === 'MEDIUM'
                      ? 'bg-amber-950 text-amber-300 border border-amber-500/40'
                      : 'bg-rose-950 text-rose-300 border border-rose-500/40'
                  }`}
                >
                  {pipelineResult.uncertainty.uncertaintyBand} Uncertainty
                </span>
              </div>
            </div>

            {/* 7-Stage Breakdown Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {pipelineResult.stages.map((st, idx) => (
                <div
                  key={st.stage}
                  className="p-3.5 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-1.5 font-mono text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-cyan-400 uppercase">
                      Stage {idx + 1}
                    </span>
                    <span className="text-[10px] text-slate-400">{st.durationMs}ms</span>
                  </div>
                  <div className="text-xs font-bold text-white">
                    {st.stage.replace(/_/g, ' ')}
                  </div>
                  <div className="text-[11px] text-slate-400 leading-tight font-sans">
                    {st.details}
                  </div>
                </div>
              ))}
            </div>

            {/* Final Validated Output */}
            <div className="p-5 rounded-2xl bg-[#070b14] border border-slate-800 space-y-3 font-mono">
              <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800">
                <span className="font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  Validated &amp; Normalized Output
                </span>
                <span className="text-[11px] text-slate-400">
                  Confidence: {(pipelineResult.confidence * 100).toFixed(1)}%
                </span>
              </div>

              <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                {pipelineResult.output}
              </p>

              {pipelineResult.safetyFlags && pipelineResult.safetyFlags.length > 0 && (
                <div className="pt-2 flex items-center gap-1.5 flex-wrap">
                  {pipelineResult.safetyFlags.map((flag) => (
                    <span
                      key={flag}
                      className="text-[10px] px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-500/30 flex items-center gap-1"
                    >
                      <AlertCircle className="w-3 h-3" />
                      {flag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
