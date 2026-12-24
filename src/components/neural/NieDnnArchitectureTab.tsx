// src/components/neural/NieDnnArchitectureTab.tsx
import React, { useState } from 'react';
import {
  Brain,
  Layers,
  Sparkles,
  Cpu,
  Plus,
  Sliders,
  CheckCircle2,
  Code2,
  Activity,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  m2TokenizationEngine,
  m2EmbeddingEngine,
  m2TransformerEngine,
  m2DeepLayerManager,
} from '../../services/m2NeuralIntelligenceEngine';
import {
  ActivationFunctionType,
  NeuralLayerConfig,
  PositionalEncodingType,
} from '../../types/m2NeuralIntelligenceTypes';

export const NieDnnArchitectureTab: React.FC = () => {
  // Layers State
  const [layers, setLayers] = useState<NeuralLayerConfig[]>(() =>
    m2DeepLayerManager.getLayers()
  );
  const [newLayerType, setNewLayerType] = useState<NeuralLayerConfig['layerType']>('dense');
  const [newLayerUnits, setNewLayerUnits] = useState<number>(64);
  const [newLayerActivation, setNewLayerActivation] = useState<ActivationFunctionType>('gelu');

  // Interactive Tokenizer & Embedding State
  const [sampleText, setSampleText] = useState<string>(
    'M2 Master transformer multi-head attention zero-trust token'
  );
  const [positionalType, setPositionalType] = useState<PositionalEncodingType>('SINUSOIDAL');
  const [activeHeadIndex, setActiveHeadIndex] = useState<number>(0);

  // Compute live tokenization
  const tokenResult = m2TokenizationEngine.tokenize(sampleText, {
    addSpecialTokens: true,
    maxTokens: 16,
  });

  // Compute live embeddings & attention
  const embeddingResult = m2EmbeddingEngine.embedTokenSequence(tokenResult.tokenIds, positionalType);
  const attentionResult = m2TransformerEngine.forwardMultiHeadAttention(
    embeddingResult.combinedEmbeddings
  );

  const handleAddLayer = () => {
    const added = m2DeepLayerManager.addLayer(newLayerType, newLayerUnits, newLayerActivation);
    setLayers(m2DeepLayerManager.getLayers());
  };

  const handlePositionalChange = (type: PositionalEncodingType) => {
    setPositionalType(type);
    m2EmbeddingEngine.setPositionalEncodingType(type);
  };

  const totalParams = m2DeepLayerManager.getTotalParameters() + m2TransformerEngine.getTotalParameters();

  return (
    <div className="space-y-6">
      {/* 1. Architecture Top Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0b1222] p-4 rounded-2xl border border-cyan-500/20 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>TOTAL PARAMETERS</span>
            <Brain className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-xl font-black text-white mt-1">
            {totalParams.toLocaleString()}
          </div>
          <div className="text-[10px] text-cyan-400/80 font-mono mt-0.5">
            Scalable M2-Owned Architecture
          </div>
        </div>

        <div className="bg-[#0b1222] p-4 rounded-2xl border border-blue-500/20 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>ATTENTION HEADS</span>
            <Cpu className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-xl font-black text-blue-300 mt-1">
            4 Heads (Scaled Dot-Product)
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
            Head Dim: 8 | d_model: 32
          </div>
        </div>

        <div className="bg-[#0b1222] p-4 rounded-2xl border border-purple-500/20 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>VOCABULARY SIZE</span>
            <Code2 className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xl font-black text-purple-300 mt-1">
            {m2TokenizationEngine.getVocabularySize()} Subwords
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
            Special Tokens: &lt;s&gt;, &lt;mod&gt;, &lt;ctx&gt;, &lt;/s&gt;
          </div>
        </div>

        <div className="bg-[#0b1222] p-4 rounded-2xl border border-emerald-500/20 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>POSITIONAL ENCODING</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-black text-emerald-300 mt-1">
            {positionalType}
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
            Sinusoidal + RoPE Rotation
          </div>
        </div>
      </div>

      {/* 2. Deep Layer Manager & Layer Stack */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Deep Layer Stack List */}
        <div className="lg:col-span-7 bg-[#0b1222] p-5 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-extrabold text-white">
                Deep Layer Manager & Neural Stacking
              </h3>
            </div>
            <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950 px-2.5 py-0.5 rounded-full border border-cyan-500/30">
              {layers.length} Layers Configured
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Configure deep neural layers, activation functions (GELU, ReLU, Swish, Tanh, Softmax), unit dimensions, and residual connections.
          </p>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {layers.map((l) => (
              <div
                key={l.layerIndex}
                className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-xs font-mono"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-cyan-950 text-cyan-300 border border-cyan-500/30 flex items-center justify-center font-bold text-[11px]">
                    L{l.layerIndex}
                  </span>
                  <div>
                    <span className="font-bold text-white uppercase tracking-wider">
                      {l.layerType.replace('_', ' ')}
                    </span>
                    <span className="text-[10px] text-slate-400 ml-2">
                      ({l.units} Units)
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-slate-800 text-cyan-300 border border-slate-700">
                    {l.activation}
                  </span>
                  {l.isTrainable ? (
                    <span className="text-[9px] text-emerald-400 bg-emerald-950/70 px-1.5 py-0.5 rounded border border-emerald-500/30">
                      TRAINABLE
                    </span>
                  ) : (
                    <span className="text-[9px] text-slate-400 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                      FROZEN
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Add Layer Control */}
          <div className="pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs font-mono">
            <select
              value={newLayerType}
              onChange={(e) => setNewLayerType(e.target.value as any)}
              className="bg-slate-900 border border-slate-700 text-slate-200 px-2.5 py-1.5 rounded-xl"
            >
              <option value="dense">Dense</option>
              <option value="transformer_attention">Transformer Attention</option>
              <option value="feed_forward">Feed-Forward</option>
              <option value="layer_norm">Layer Norm</option>
              <option value="residual_add">Residual Add</option>
              <option value="output">Output</option>
            </select>

            <input
              type="number"
              value={newLayerUnits}
              onChange={(e) => setNewLayerUnits(Number(e.target.value))}
              placeholder="Units"
              className="bg-slate-900 border border-slate-700 text-slate-200 px-2.5 py-1.5 rounded-xl"
            />

            <select
              value={newLayerActivation}
              onChange={(e) => setNewLayerActivation(e.target.value as any)}
              className="bg-slate-900 border border-slate-700 text-slate-200 px-2.5 py-1.5 rounded-xl"
            >
              <option value="gelu">GELU</option>
              <option value="relu">ReLU</option>
              <option value="swish">Swish/SiLU</option>
              <option value="tanh">Tanh</option>
              <option value="sigmoid">Sigmoid</option>
              <option value="softmax">Softmax</option>
              <option value="linear">Linear</option>
            </select>

            <button
              type="button"
              onClick={handleAddLayer}
              className="flex items-center justify-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold px-3 py-1.5 rounded-xl cursor-pointer transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Layer</span>
            </button>
          </div>
        </div>

        {/* Right: Transformer Multi-Head Attention Visualizer */}
        <div className="lg:col-span-5 bg-[#0b1222] p-5 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-extrabold text-white">
                Multi-Head Attention Matrix
              </h3>
            </div>
            <span className="text-[10px] font-mono text-blue-300 bg-blue-950 px-2.5 py-0.5 rounded-full border border-blue-500/30">
              Scaled Dot-Product
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-400">Head:</span>
            {[0, 1, 2, 3].map((h) => (
              <button
                key={h}
                onClick={() => setActiveHeadIndex(h)}
                className={`px-2 py-0.5 rounded font-bold cursor-pointer transition-all ${
                  activeHeadIndex === h
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                Head {h + 1}
              </button>
            ))}
          </div>

          {/* Attention Heatmap Matrix */}
          <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800/80">
            <div className="text-[10px] font-mono text-slate-400 mb-2 flex items-center justify-between">
              <span>Attention Heatmap (Tokens 1..{Math.min(tokenResult.tokens.length, 6)})</span>
              <span className="text-cyan-300">Peak: {attentionResult.maxAttentionScore.toFixed(3)}</span>
            </div>

            <div className="grid gap-1">
              {attentionResult.perHeadMatrices[activeHeadIndex]?.matrix
                .slice(0, 6)
                .map((row, r) => (
                  <div key={r} className="flex items-center gap-1">
                    <span className="text-[9px] font-mono text-slate-500 w-12 truncate text-right mr-1">
                      {tokenResult.tokens[r] || `T${r}`}
                    </span>
                    {row.slice(0, 6).map((val, c) => {
                      const intensity = Math.min(1, Math.max(0.1, val));
                      return (
                        <div
                          key={c}
                          title={`[${tokenResult.tokens[r] || r}, ${tokenResult.tokens[c] || c}] = ${(val * 100).toFixed(1)}%`}
                          style={{ backgroundColor: `rgba(6, 182, 212, ${intensity})` }}
                          className="w-6 h-6 rounded flex items-center justify-center text-[8px] font-mono font-bold text-white shadow-sm"
                        >
                          {(val * 10).toFixed(0)}
                        </div>
                      );
                    })}
                  </div>
                ))}
            </div>
          </div>

          <div className="text-[11px] text-slate-400 font-mono space-y-1">
            <div className="flex justify-between">
              <span>Attention Formula:</span>
              <span className="text-cyan-300 font-bold">softmax(Q K^T / √d_k) V</span>
            </div>
            <div className="flex justify-between">
              <span>Max Attention Pair:</span>
              <span className="text-emerald-400">
                [{tokenResult.tokens[attentionResult.maxAttentionPair[0]] || 'ctx'},{' '}
                {tokenResult.tokens[attentionResult.maxAttentionPair[1]] || 'mod'}]
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Interactive Tokenizer & Embedding Sandbox */}
      <div className="bg-[#0b1222] p-5 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-extrabold text-white">
              Interactive Tokenization & Semantic Embedding Sandbox
            </h3>
          </div>

          {/* Positional Encoding Selector */}
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-400">Positional Encoding:</span>
            {(['SINUSOIDAL', 'LEARNED', 'ROTARY_ROPE'] as PositionalEncodingType[]).map((t) => (
              <button
                key={t}
                onClick={() => handlePositionalChange(t)}
                className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-all ${
                  positionalType === t
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Input prompt */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-mono text-slate-400 uppercase">
            Interactive Test Prompt (Live Tokenizer & Vector Projection)
          </label>
          <input
            type="text"
            value={sampleText}
            onChange={(e) => setSampleText(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-cyan-200 font-mono focus:border-cyan-500 focus:outline-none"
          />
        </div>

        {/* Token Chips */}
        <div className="space-y-2">
          <div className="text-[11px] font-mono text-slate-400">
            Tokenized Sequence ({tokenResult.tokens.length} tokens):
          </div>
          <div className="flex flex-wrap gap-2">
            {tokenResult.tokens.map((tok, idx) => {
              const isSpecial = tok.startsWith('<') && tok.endsWith('>');
              return (
                <div
                  key={idx}
                  className={`px-2.5 py-1 rounded-xl text-xs font-mono flex items-center gap-1.5 border ${
                    isSpecial
                      ? 'bg-amber-950/80 text-amber-300 border-amber-500/40 font-bold'
                      : 'bg-slate-900 text-cyan-300 border-slate-700'
                  }`}
                >
                  <span>{tok}</span>
                  <span className="text-[9px] text-slate-500">#{tokenResult.tokenIds[idx]}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Embedding Vectors Sample */}
        <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-2 text-xs font-mono">
          <div className="flex justify-between items-center text-[10px] text-slate-400">
            <span>32-DIMENSIONAL CONTINUOUS VECTOR PROJECTION (SAMPLE EMBEDDING)</span>
            <span className="text-cyan-300">Normalized L2 Unit Norm</span>
          </div>
          <div className="overflow-x-auto text-[10px] text-cyan-400/90 font-mono py-1">
            [{embeddingResult.combinedEmbeddings[0]?.slice(0, 16).map((v) => v.toFixed(3)).join(', ')} ... +16 dimensions]
          </div>
        </div>
      </div>
    </div>
  );
};
