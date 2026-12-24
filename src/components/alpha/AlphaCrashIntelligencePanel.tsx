// src/components/alpha/AlphaCrashIntelligencePanel.tsx
// M2-CRASH-ALPHA-INTELLIGENT-RECOVERY-001
// Dedicated Crash Intelligence workspace inside Existing M2 Alpha AI (MOD-M2-ALPHA).
// Advisory & Diagnostic only: never executes Level B/C destructive repairs or trains model weights.

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  KeyRound,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type {
  AlphaIncidentKnowledgeRecord,
  CrashIncidentRecord,
  FailurePatternInsight,
  PreventionRecommendation,
} from '../../types/m2CrashedCentreTypes';

interface OwnerTokens {
  sessionToken?: string;
  csrfToken: string;
}

export const AlphaCrashIntelligencePanel: React.FC = () => {
  const [incidents, setIncidents] = useState<CrashIncidentRecord[]>([]);
  const [knowledge, setKnowledge] = useState<AlphaIncidentKnowledgeRecord[]>([]);
  const [patterns, setPatterns] = useState<FailurePatternInsight[]>([]);
  const [recommendations, setRecommendations] = useState<PreventionRecommendation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [knowledgeQuery, setKnowledgeQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [requiresUnlock, setRequiresUnlock] = useState(false);
  const [unlockPassword, setUnlockPassword] = useState('');
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const tokensRef = useRef<OwnerTokens | null>(null);

  const headersFor = useCallback((mutating: boolean): Record<string, string> => {
    const h: Record<string, string> = {};
    if (tokensRef.current?.sessionToken) {
      h['x-m2-vault-session'] = tokensRef.current.sessionToken;
    }
    if (mutating) {
      h['Content-Type'] = 'application/json';
      if (tokensRef.current?.csrfToken) {
        h['x-m2-csrf-token'] = tokensRef.current.csrfToken;
      }
    }
    return h;
  }, []);

  const loadIntelligence = useCallback(async (q = '') => {
    try {
      const res = await fetch(
        `/api/m2-master/crash-recovery/alpha/intelligence?q=${encodeURIComponent(q)}`,
        {
          credentials: 'include',
          headers: headersFor(false),
        }
      );
      if (res.status === 401 || res.status === 403) {
        setRequiresUnlock(true);
        setLoading(false);
        return;
      }
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setErrorMsg(data?.error || 'Failed to load Alpha Crash Intelligence data.');
        setLoading(false);
        return;
      }
      const list = (data.incidentsForAnalysis || []) as CrashIncidentRecord[];
      setIncidents(list);
      setKnowledge((data.knowledgeMatches || []) as AlphaIncidentKnowledgeRecord[]);
      setPatterns((data.patterns || []) as FailurePatternInsight[]);
      setRecommendations((data.preventionRecommendations || []) as PreventionRecommendation[]);
      if (!selectedId && list.length > 0) setSelectedId(list[0].incidentId);
      setRequiresUnlock(false);
      setErrorMsg(null);
    } catch {
      setErrorMsg('Unable to reach backend Alpha Crash Intelligence endpoint.');
    } finally {
      setLoading(false);
    }
  }, [headersFor, selectedId]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const s = await fetch('/api/repository/github/owner/session', {
          credentials: 'include',
          headers: headersFor(false),
        });
        const sData = await s.json().catch(() => ({}));
        if (active && s.ok && sData?.isUnlocked && sData?.csrfToken) {
          tokensRef.current = { csrfToken: sData.csrfToken };
        }
      } catch {}
      if (active) await loadIntelligence(knowledgeQuery);
    };
    void init();
    return () => {
      active = false;
    };
  }, [headersFor, loadIntelligence, knowledgeQuery]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy('unlock');
    setUnlockError(null);
    try {
      const res = await fetch('/api/repository/github/owner/unlock', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: unlockPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setUnlockError(data?.error || 'Vault unlock failed.');
        return;
      }
      tokensRef.current = { sessionToken: data.sessionToken, csrfToken: data.csrfToken };
      setUnlockPassword('');
      setRequiresUnlock(false);
      await loadIntelligence(knowledgeQuery);
    } catch {
      setUnlockError('Network error unlocking Vault.');
    } finally {
      setBusy(null);
    }
  };

  const triggerAlphaAction = async (key: string, url: string, msg: string) => {
    setBusy(key);
    setErrorMsg(null);
    setNotice(null);
    try {
      const res = await fetch(url, {
        method: 'POST',
        credentials: 'include',
        headers: headersFor(true),
        body: JSON.stringify({}),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === false) {
        setErrorMsg(data?.error || `Action ${key} denied.`);
      } else {
        setNotice(msg);
      }
      await loadIntelligence(knowledgeQuery);
    } catch {
      setErrorMsg(`Request failed for ${key}.`);
    } finally {
      setBusy(null);
    }
  };

  const selected = incidents.find((i) => i.incidentId === selectedId) || incidents[0] || null;

  if (loading) {
    return (
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-slate-300 flex items-center gap-2">
        <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
        <span>Loading Alpha Crash Intelligence Workspace...</span>
      </div>
    );
  }

  if (requiresUnlock) {
    return (
      <div className="max-w-lg mx-auto my-6 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <KeyRound className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-white">Super Admin Vault Session Required</h3>
            <p className="text-xs text-slate-400 mt-1">
              Unlock Vault session to inspect redacted diagnostic packages and Alpha 14-point crash repair plans.
            </p>
          </div>
        </div>
        {unlockError && <div className="text-xs text-rose-300">{unlockError}</div>}
        <form onSubmit={handleUnlock} className="space-y-2">
          <input
            type="password"
            value={unlockPassword}
            onChange={(e) => setUnlockPassword(e.target.value)}
            placeholder="Super Admin Vault password"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 font-mono"
          />
          <button
            type="submit"
            disabled={busy === 'unlock' || !unlockPassword}
            className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
          >
            Unlock Crash Intelligence
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-cyan-400" />
            <span>M2 Alpha Crash Intelligence & Evidence-Based Repair Advisor</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Advisory boundary active: Alpha diagnoses root causes and generates 14-point plans without executing destructive repairs or modifying model weights.
          </p>
        </div>
        <button
          onClick={() => void loadIntelligence(knowledgeQuery)}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Diagnostics</span>
        </button>
      </div>

      {notice && (
        <div className="p-3 bg-emerald-950/50 border border-emerald-800 rounded-xl text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3 bg-rose-950/50 border border-rose-800 rounded-xl text-xs text-rose-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
          <div className="text-xs font-semibold text-slate-300 uppercase">Incidents Handed Over ({incidents.length})</div>
          <div className="space-y-1.5 max-h-72 overflow-y-auto">
            {incidents.map((inc) => (
              <button
                key={inc.incidentId}
                onClick={() => setSelectedId(inc.incidentId)}
                className={`w-full text-left p-2.5 rounded-lg border text-xs cursor-pointer ${
                  selected?.incidentId === inc.incidentId
                    ? 'bg-slate-950 border-cyan-500/60 text-white'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300'
                }`}
              >
                <div className="font-semibold truncate">{inc.componentId}</div>
                <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                  {inc.failureCategory} · {inc.recoveryStatus}
                </div>
              </button>
            ))}
            {incidents.length === 0 && (
              <div className="text-xs text-slate-500 font-mono">No incidents currently queued for Alpha analysis.</div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          {selected ? (
            <>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <div className="text-xs font-semibold text-white">
                    {selected.incidentId} — {selected.componentId}
                  </div>
                  <div className="text-[11px] font-mono text-slate-400">
                    {selected.severityLevel} · {selected.permissionLevel} · {selected.impactedModules.length} affected module(s)
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      void triggerAlphaAction(
                        'analyze',
                        `/api/m2-master/crash-recovery/incidents/${selected.incidentId}/analyze`,
                        `Generated Alpha 14-point root cause & repair plan for ${selected.incidentId}.`
                      )
                    }
                    disabled={busy !== null}
                    className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Analyze Root Cause</span>
                  </button>
                  {selected.recoveryStatus === 'RECOVERED' && (
                    <button
                      onClick={() =>
                        void triggerAlphaAction(
                          'learn',
                          `/api/m2-master/crash-recovery/alpha/learn/${selected.incidentId}`,
                          `Stored sanitized verified resolution in M2 Knowledge (no weight training).`
                        )
                      }
                      disabled={busy !== null}
                      className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Save Knowledge</span>
                    </button>
                  )}
                </div>
              </div>

              {selected.alphaRepairPlan && (
                <div className="space-y-2 text-xs">
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-1">
                    <div className="font-mono text-[11px] text-cyan-300">
                      Evidence: {selected.alphaRepairPlan.evidenceCompleteness} · Scope: {selected.alphaRepairPlan.isolationScope}
                    </div>
                    <div className="text-slate-200">{selected.alphaRepairPlan.recommendedRepair}</div>
                    <div className="text-[11px] text-emerald-300">
                      Confirmed Root Causes: {selected.alphaRepairPlan.confirmedRootCauses.join(' | ') || 'Pending sufficient diagnostics'}
                    </div>
                    {selected.alphaRepairPlan.suspectedRootCauses.length > 0 && (
                      <div className="text-[11px] text-amber-300">
                        Suspected: {selected.alphaRepairPlan.suspectedRootCauses.join(' | ')}
                      </div>
                    )}
                    {selected.alphaRepairPlan.missingDiagnosticsRequested.length > 0 && (
                      <div className="text-[11px] text-rose-300">
                        Requested Diagnostics: {selected.alphaRepairPlan.missingDiagnosticsRequested.join(', ')}
                      </div>
                    )}
                  </div>

                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-1.5">
                    <div className="font-semibold text-slate-200">Alternative Strategies & Risk Trade-Offs</div>
                    {selected.alphaRepairPlan.alternativeRepairMethods.map((alt) => (
                      <div key={alt.strategyId} className="text-[11px] font-mono text-slate-400">
                        {alt.title} · {alt.permissionLevel} · Risk {alt.riskScore}/100 · {alt.tradeoffs}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-xs text-slate-400">Select an incident to inspect Alpha's diagnosis and repair strategies.</div>
          )}
        </div>
      </div>

      {/* Learned Verified Incident Knowledge Base (Non-Training) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="text-xs font-semibold text-white flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-emerald-400" />
            <span>Verified Incident Knowledge Lookup ({knowledge.length}) — Zero Weight Training</span>
          </div>
          <input
            value={knowledgeQuery}
            onChange={(e) => setKnowledgeQuery(e.target.value)}
            placeholder="Filter learned resolutions..."
            className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
          {knowledge.map((k) => (
            <div key={k.knowledgeId} className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg space-y-1">
              <div className="font-mono text-[11px] text-cyan-300">
                {k.componentId} · {k.failureCategory} · weightTrainingProhibited={String(k.weightTrainingProhibited)}
              </div>
              <div className="text-slate-200">{k.verifiedResolution}</div>
            </div>
          ))}
        </div>
        <div className="text-[11px] font-mono text-slate-500">
          Detected Patterns: {patterns.length} · Pending Preventive Recommendations: {recommendations.filter((r) => r.status === 'PROPOSED').length}
        </div>
      </div>
    </div>
  );
};
