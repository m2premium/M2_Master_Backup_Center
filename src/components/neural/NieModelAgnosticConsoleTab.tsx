// src/components/neural/NieModelAgnosticConsoleTab.tsx
import React, { useState } from 'react';
import {
  Terminal,
  Send,
  Cpu,
  Brain,
  Wifi,
  WifiOff,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  m2NeuralIntelligenceEngine,
  m2ModelAgnosticInferenceEngine,
} from '../../services/m2NeuralIntelligenceEngine';
import {
  M2AiRequestPayload,
  M2AiResponse,
  M2ModelProviderMetadata,
  M2ModelProviderType,
  NieTaskIntent,
} from '../../types/m2NeuralIntelligenceTypes';

export const NieModelAgnosticConsoleTab: React.FC = () => {
  const [providers, setProviders] = useState<M2ModelProviderMetadata[]>(() =>
    m2ModelAgnosticInferenceEngine.getRegisteredProviders()
  );
  const [activeProvider, setActiveProvider] = useState<M2ModelProviderMetadata>(() =>
    m2ModelAgnosticInferenceEngine.getActiveProvider()
  );

  const [selectedModuleId, setSelectedModuleId] = useState<string>('MOD-M2-ALPHA');
  const [promptText, setPromptText] = useState<string>(
    'Synthesize safe voice intent execution flow with zero-trust validation'
  );
  const [selectedIntent, setSelectedIntent] = useState<NieTaskIntent>('REASONING');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [response, setResponse] = useState<M2AiResponse | null>(null);

  const handleProviderSelect = (providerId: string) => {
    m2ModelAgnosticInferenceEngine.setActiveProvider(providerId);
    setActiveProvider(m2ModelAgnosticInferenceEngine.getActiveProvider());
  };

  const handleExecuteRequest = async () => {
    setIsProcessing(true);
    try {
      const payload: M2AiRequestPayload = {
        requestId: `REQ-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        context: {
          moduleId: selectedModuleId,
          moduleName: selectedModuleId,
          featureKey: 'CROSS_MODULE_CONSOLE',
          executionTier: 'CORE',
          environment: typeof navigator !== 'undefined' && !navigator.onLine ? 'OFFLINE_ISOLATED' : 'BROWSER_LOCAL',
          timestamp: new Date().toISOString(),
        },
        prompt: promptText,
        intent: selectedIntent,
        parameters: {
          preferredProvider: activeProvider.type,
          requireReasoningTrace: true,
        },
        timestamp: new Date().toISOString(),
      };

      const res = await m2NeuralIntelligenceEngine.aiRequest(payload);
      setResponse(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Model-Agnostic Provider Cards */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-slate-400 font-bold uppercase tracking-wider">
            Model-Agnostic Abstraction Layer (Select Execution Target)
          </span>
          <span className="text-cyan-300">
            Active: {activeProvider.name}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {providers.map((p) => {
            const isSelected = p.providerId === activeProvider.providerId;
            return (
              <button
                key={p.providerId}
                type="button"
                onClick={() => handleProviderSelect(p.providerId)}
                className={`p-4 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#0d1c33] border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                    : 'bg-[#0b1222] border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white font-mono">
                      {p.name}
                    </span>
                    {p.isAvailableOffline ? (
                      <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
                        <WifiOff className="w-2.5 h-2.5" />
                        OFFLINE
                      </span>
                    ) : (
                      <span className="text-[9px] font-mono text-blue-400 bg-blue-950 px-1.5 py-0.5 rounded border border-blue-500/30 flex items-center gap-1">
                        <Wifi className="w-2.5 h-2.5" />
                        ONLINE
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2">
                    {p.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 mt-2 flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>
                    {p.parametersCount > 0
                      ? `${(p.parametersCount / 1000).toFixed(0)}k params`
                      : 'Hybrid Router'}
                  </span>
                  <span className="text-cyan-400">{p.latencyBudgetMs}ms budget</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Standardized AI Request Console */}
      <div className="bg-[#0b1222] p-5 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-extrabold text-white">
              Standardized M2 AI Interface Console
            </h3>
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            One interface for all current and future M2 modules
          </span>
        </div>

        {/* Form Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
          <div className="space-y-1">
            <label className="text-[10px] text-slate-400">CALLER MODULE</label>
            <select
              value={selectedModuleId}
              onChange={(e) => setSelectedModuleId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 px-3 py-2 rounded-xl"
            >
              <option value="MOD-M2-ALPHA">MOD-M2-ALPHA (Alpha Master Core)</option>
              <option value="MOD-M2-CYBER">MOD-M2-CYBER (Cyber Intelligence)</option>
              <option value="MOD-M2-TRADING">MOD-M2-TRADING (Trading Engine)</option>
              <option value="MOD-M2-FATHERSYNC">MOD-M2-FATHERSYNC (Backup & Sync)</option>
              <option value="MOD-M2-NIE">MOD-M2-NIE (Neural Core)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-slate-400">TASK INTENT</label>
            <select
              value={selectedIntent}
              onChange={(e) => setSelectedIntent(e.target.value as any)}
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 px-3 py-2 rounded-xl"
            >
              <option value="REASONING">REASONING (Contextual Inference)</option>
              <option value="ERROR_DIAGNOSIS">ERROR_DIAGNOSIS (Anomaly & Heuristics)</option>
              <option value="SECURITY_AUDIT">SECURITY_AUDIT (Zero-Trust Rule 8)</option>
              <option value="PATTERN_RECOGNITION">PATTERN_RECOGNITION (Data Scope)</option>
              <option value="CODE_SYNTHESIS">CODE_SYNTHESIS (Controlled Patch)</option>
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-mono text-slate-400">PROMPT / REQUEST PAYLOAD</label>
          <div className="relative">
            <textarea
              rows={3}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs font-mono text-cyan-200 focus:border-cyan-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleExecuteRequest}
              disabled={isProcessing || !promptText.trim()}
              className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-bold shadow cursor-pointer transition-all disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isProcessing ? 'Processing...' : 'Execute Request'}</span>
            </button>
          </div>
        </div>

        {/* Live Response Panel */}
        {response && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 font-mono text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400">ENGINE:</span>
                <span className="text-[11px] font-bold text-cyan-300 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-500/30">
                  {response.engineUsed}
                </span>
                <span className="text-[10px] text-slate-400">CONFIDENCE:</span>
                <span className="text-[11px] font-bold text-emerald-400">
                  {(response.confidence * 100).toFixed(1)}%
                </span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-slate-400">
                <Clock className="w-3 h-3" />
                <span>{response.executionTimeMs}ms latency</span>
              </div>
            </div>

            <div className="text-slate-200 whitespace-pre-wrap font-mono text-xs leading-relaxed">
              {response.output}
            </div>

            {response.reasoningSteps && response.reasoningSteps.length > 0 && (
              <div className="pt-2 border-t border-slate-800/80 space-y-1">
                <div className="text-[10px] text-slate-400 font-bold uppercase">
                  Neural Reasoning Trace:
                </div>
                {response.reasoningSteps.map((step, i) => (
                  <div key={i} className="text-[11px] text-slate-300 flex items-center gap-1.5">
                    <span className="text-cyan-400">▸</span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};
