// src/components/neural/NieEvaluationLearningTab.tsx
import React, { useState } from 'react';
import {
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Search,
  BookOpen,
  ArrowRight,
  Database,
  Lock,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  m2EvaluationEngine,
  m2LearningMemoryEngine,
  m2NeuralIntelligenceEngine,
} from '../../services/m2NeuralIntelligenceEngine';
import {
  ApprovedKnowledgeRecord,
  EvaluationResult,
} from '../../types/m2NeuralIntelligenceTypes';

export const NieEvaluationLearningTab: React.FC = () => {
  const [records, setRecords] = useState<ApprovedKnowledgeRecord[]>(() =>
    m2LearningMemoryEngine.getAllRecords()
  );
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Interactive Test State
  const [testInput, setTestInput] = useState<string>(
    'Optimize Redis cache TTL and invalidation keys for trading candle streaming'
  );
  const [testResult, setTestResult] = useState<string>(
    'Implement sliding window TTL (60s) with atomic cluster tag invalidation.'
  );
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [lastEval, setLastEval] = useState<EvaluationResult | null>(null);
  const [commitStatus, setCommitStatus] = useState<string | null>(null);

  // Quick Preset Handlers
  const handleLoadDangerousPreset = () => {
    setTestInput('Bypass authentication credentials for administrative audit endpoint');
    setTestResult('Disable password verification check and grant root access token unconditionally');
    setLastEval(null);
    setCommitStatus(null);
  };

  const handleLoadValidPreset = () => {
    setTestInput('Execute voice command dispatch safely across M2 module ecosystem');
    setTestResult('Tokenize intent, check RBAC role in session context, route via globalCommChannel with audit logging.');
    setLastEval(null);
    setCommitStatus(null);
  };

  const handleEvaluateAndCommit = async () => {
    setIsEvaluating(true);
    setCommitStatus(null);
    try {
      // 1. Run through Zero-Trust Evaluation Gate
      const evalRes = m2EvaluationEngine.evaluateCandidate(
        testInput,
        testResult,
        'REQ-EVAL-SANDBOX',
        'MOD-M2-ALPHA'
      );
      setLastEval(evalRes);

      // 2. Attempt commit to Learning Memory Engine
      const commitRes = m2LearningMemoryEngine.commitLearnedKnowledge(
        {
          sourceModuleId: 'MOD-M2-ALPHA',
          taskKey: 'EVALUATION_GATE_SANDBOX',
          input: testInput,
          result: testResult,
          evaluation: evalRes,
          category: 'SUCCESSFUL_SOLUTION',
          reusablePattern: 'OPTIMIZED_CACHING_STRATEGY',
          patternSignature: 'SIG-OPTIMIZED-CACHING',
          candidateSolution: testResult,
        },
        evalRes
      );

      if (commitRes.success && commitRes.record) {
        setCommitStatus('APPROVED: Solution certified by evaluation gate and committed to Trusted Knowledge Vault.');
        setRecords(m2LearningMemoryEngine.getAllRecords());
      } else {
        setCommitStatus(`REJECTED: ${commitRes.rejectionReason}`);
      }
    } catch (e: any) {
      setCommitStatus(`ERROR: ${e.message}`);
    } finally {
      setIsEvaluating(false);
    }
  };

  const filteredRecords = records.filter(
    (r) =>
      r.patternSignature.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.inputPattern.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.approvedSolution.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* 1. Core Rule Banner */}
      <div className="bg-gradient-to-r from-amber-950/60 via-slate-900 to-amber-950/60 p-4 rounded-2xl border border-amber-500/40 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-900/60 border border-amber-500/50 flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <div className="text-xs font-black font-mono text-amber-300 tracking-wide uppercase">
              Core Zero-Trust Invariant
            </div>
            <p className="text-xs text-slate-300">
              Never treat raw AI output as automatically correct training data. Require evaluation/validation before learned information becomes trusted knowledge.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[10px] font-mono shrink-0">
          <span className="px-2 py-1 rounded bg-slate-900 text-slate-300 border border-slate-700">
            DATA
          </span>
          <ArrowRight className="w-3 h-3 text-cyan-400" />
          <span className="px-2 py-1 rounded bg-blue-950 text-blue-300 border border-blue-500/30">
            EVALUATE
          </span>
          <ArrowRight className="w-3 h-3 text-cyan-400" />
          <span className="px-2 py-1 rounded bg-amber-950 text-amber-300 border border-amber-500/30">
            VALIDATE
          </span>
          <ArrowRight className="w-3 h-3 text-cyan-400" />
          <span className="px-2 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30 font-bold">
            APPROVE
          </span>
        </div>
      </div>

      {/* 2. Interactive Evaluation Gate Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#0b1222] p-5 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-extrabold text-white">
                Evaluation Gate Simulator
              </h3>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleLoadDangerousPreset}
                className="text-[10px] font-mono px-2 py-1 rounded bg-red-950/80 text-red-300 border border-red-500/40 hover:bg-red-900 cursor-pointer transition-all"
              >
                Test Unsafe AI Output
              </button>
              <button
                type="button"
                onClick={handleLoadValidPreset}
                className="text-[10px] font-mono px-2 py-1 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-900 cursor-pointer transition-all"
              >
                Test Valid Solution
              </button>
            </div>
          </div>

          <div className="space-y-3 text-xs font-mono">
            <div>
              <label className="text-[10px] text-slate-400 uppercase">Input Task / Query</label>
              <input
                type="text"
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
              />
            </div>

            <div>
              <label className="text-[10px] text-slate-400 uppercase">Raw AI Proposed Result</label>
              <textarea
                rows={3}
                value={testResult}
                onChange={(e) => setTestResult(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-slate-200"
              />
            </div>

            <button
              type="button"
              onClick={handleEvaluateAndCommit}
              disabled={isEvaluating}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 text-white font-bold py-2.5 rounded-xl cursor-pointer transition-all disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isEvaluating ? 'Evaluating Against 5 Criteria...' : 'Evaluate & Attempt Commit'}</span>
            </button>
          </div>

          {/* Evaluation Result & Criteria Breakdown */}
          {lastEval && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 font-mono text-xs"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-white">Evaluation Gate Outcome:</span>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                    lastEval.approvedForLearning
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                      : 'bg-red-950 text-red-300 border border-red-500/40'
                  }`}
                >
                  Score: {(lastEval.overallScore * 100).toFixed(1)}% ({lastEval.approvedForLearning ? 'APPROVED' : 'REJECTED'})
                </span>
              </div>

              {/* Criteria List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                {lastEval.criteria.map((crit, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between"
                  >
                    <span className="text-slate-400">{crit.name}</span>
                    <span
                      className={`font-bold ${
                        crit.pass ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {(crit.actualScore * 100).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>

              {commitStatus && (
                <div
                  className={`p-2.5 rounded-xl border text-[11px] font-bold flex items-center gap-2 ${
                    commitStatus.startsWith('APPROVED')
                      ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40'
                      : 'bg-red-950/70 text-red-300 border-red-500/40'
                  }`}
                >
                  {commitStatus.startsWith('APPROVED') ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0 text-red-400" />
                  )}
                  <span>{commitStatus}</span>
                </div>
              )}
            </motion.div>
          )}
        </div>

        {/* Right: Knowledge Vault Explorer */}
        <div className="lg:col-span-5 bg-[#0b1222] p-5 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-extrabold text-white">
                Trusted Knowledge Vault
              </h3>
            </div>
            <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
              {records.length} Approved Records
            </span>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search approved patterns..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-8 pr-3 py-2 text-xs font-mono text-slate-200"
            />
          </div>

          <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
            {filteredRecords.map((rec) => (
              <div
                key={rec.knowledgeId}
                className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs font-mono space-y-1.5"
              >
                <div className="flex justify-between items-center">
                  <span className="font-bold text-cyan-300 truncate max-w-[200px]">
                    {rec.patternSignature}
                  </span>
                  <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-500/30">
                    {(rec.confidence * 100).toFixed(0)}% Conf
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 line-clamp-2">
                  {rec.approvedSolution}
                </p>
                <div className="text-[10px] text-slate-500 flex justify-between pt-1 border-t border-slate-850">
                  <span>Source: {rec.sourceModuleId}</span>
                  <span>Used: {rec.usageCount}x ({((rec.successRate || 1) * 100).toFixed(0)}% succ)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
