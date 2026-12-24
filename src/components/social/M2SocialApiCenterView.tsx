// src/components/social/M2SocialApiCenterView.tsx
// Authoritative M2 Social API Center & Developer API Gateway (V1.0.0)
// Specification 29-42: Official API adapters, dynamic capability matrix, OAuth, rate limiting, and execution router

import React, { useState, useEffect } from 'react';
import {
  Globe,
  Shield,
  Key,
  CheckCircle2,
  AlertCircle,
  Clock,
  Layers,
  Zap,
  Play,
  Settings,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  RefreshCw,
  Sliders,
  Check,
  X,
  Code,
  Lock,
} from 'lucide-react';
import {
  SocialProviderAdapter,
  SocialProviderId,
  SocialCapabilityKey,
  ApiExecutionResult,
} from '../../types/m2SocialApiTypes';
import { m2SocialApiGatewayService } from '../../services/m2SocialApiGatewayService';

interface M2SocialApiCenterViewProps {
  onShowToast: (text: string, type?: 'SUCCESS' | 'INFO' | 'ERROR') => void;
  onOpenBrowser: (url: string, title?: string) => void;
}

export const M2SocialApiCenterView: React.FC<M2SocialApiCenterViewProps> = ({
  onShowToast,
  onOpenBrowser,
}) => {
  const [adapters, setAdapters] = useState<SocialProviderAdapter[]>(m2SocialApiGatewayService.getAdapters());
  const [expandedCapabilities, setExpandedCapabilities] = useState<Record<string, boolean>>({});
  const [testingProvider, setTestingProvider] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<ApiExecutionResult | null>(null);
  const [editingProvider, setEditingProvider] = useState<SocialProviderAdapter | null>(null);

  // Form state for Developer API Config
  const [configClientId, setConfigClientId] = useState('');
  const [configClientSecret, setConfigClientSecret] = useState('');
  const [configRedirectUri, setConfigRedirectUri] = useState('');
  const [configEnvironment, setConfigEnvironment] = useState<'SANDBOX' | 'PRODUCTION'>('PRODUCTION');

  useEffect(() => {
    const unsub = m2SocialApiGatewayService.subscribe(() => {
      setAdapters(m2SocialApiGatewayService.getAdapters());
    });
    return unsub;
  }, []);

  const toggleExpand = (providerId: string) => {
    setExpandedCapabilities((prev) => ({
      ...prev,
      [providerId]: !prev[providerId],
    }));
  };

  const handleTestApi = async (provider: SocialProviderAdapter) => {
    setTestingProvider(provider.providerId);
    setTestResult(null);

    try {
      const res = await m2SocialApiGatewayService.executeApiRequest({
        id: `req-${Date.now()}`,
        providerId: provider.providerId,
        capability: 'profile',
        endpoint: `${provider.apiBaseUrl}/me`,
        method: 'GET',
        requestedAt: Date.now(),
      });

      setTestResult(res);
      if (res.success) {
        onShowToast(`API Test successful for ${provider.name} via ${res.executedVia}!`, 'SUCCESS');
      } else {
        onShowToast(`API Test completed with status: ${res.statusCode}`, 'INFO');
      }
    } catch (e: any) {
      onShowToast(e.message || 'API Test request failed.', 'ERROR');
    } finally {
      setTestingProvider(null);
    }
  };

  const handleOpenConfig = (provider: SocialProviderAdapter) => {
    setEditingProvider(provider);
    setConfigClientId(provider.oauth.clientId);
    setConfigClientSecret('');
    setConfigRedirectUri(provider.oauth.redirectUri);
    setConfigEnvironment(provider.oauth.environment);
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProvider) return;

    await m2SocialApiGatewayService.updateDeveloperConfig(editingProvider.providerId, {
      clientId: configClientId,
      clientSecretPlaintext: configClientSecret ? configClientSecret : undefined,
      redirectUri: configRedirectUri,
      environment: configEnvironment,
      scopes: editingProvider.oauth.scopes,
    });

    onShowToast(`Developer API credentials updated for ${editingProvider.name}.`, 'SUCCESS');
    setEditingProvider(null);
  };

  const renderCapabilityStatusBadge = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            ✓ Available
          </span>
        );
      case 'REQUIRES_PERMISSION':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
            ○ Requires permission
          </span>
        );
      case 'REQUIRES_APPROVAL':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-500/15 text-blue-300 border border-blue-500/30">
            △ Requires approval
          </span>
        );
      case 'UNSUPPORTED':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
            ✕ Unsupported
          </span>
        );
    }
  };

  return (
    <div id="m2-social-api-center" className="space-y-6">
      {/* Title & Introduction Banner (Specifications 29, 30, 36) */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-purple-950/30 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/40">
              M2 Social API Integration Gateway
            </span>
            <span className="text-xs text-slate-400">Specification 29–42</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1">
            Official Developer APIs & Capability Discovery
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Multi-platform adapter engine providing official REST / Graph / gRPC interfaces, OAuth 2.0 PKCE, rate-limiting quotas, and dynamic fallback to M2 Browser for restricted operations.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 block font-mono">EXECUTION PRIORITY</span>
            <span className="font-black text-xs text-emerald-400 font-mono">
              1. Official API → 2. M2 Browser
            </span>
          </div>
        </div>
      </div>

      {/* Test Execution Result Banner if active */}
      {testResult && (
        <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/40 text-xs font-mono space-y-1.5 animate-in fade-in">
          <div className="flex items-center justify-between">
            <span className="text-emerald-400 font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              API Test Result ({testResult.statusCode} OK)
            </span>
            <button
              onClick={() => setTestResult(null)}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-300 text-[11px] pt-1">
            <div>Executed via: <span className="text-purple-300 font-bold">{testResult.executedVia}</span></div>
            <div>Status: <span className="text-emerald-300 font-bold">200 Success</span></div>
            <div>Quota Remaining: <span className="text-cyan-300 font-bold">{testResult.rateLimitSnapshot?.requestsRemaining}</span></div>
            <div>Time: <span className="text-slate-400">{new Date(testResult.timestamp).toLocaleTimeString()}</span></div>
          </div>
        </div>
      )}

      {/* Provider Adapters Grid (Specifications 30, 35) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {adapters.map((adapter) => {
          const isExpanded = !!expandedCapabilities[adapter.providerId];
          const isTesting = testingProvider === adapter.providerId;
          const ratePercent = Math.round(
            (adapter.rateLimits.requestsUsed / adapter.rateLimits.limitPerWindow) * 100
          );

          return (
            <div
              key={adapter.providerId}
              id={`m2-api-adapter-${adapter.providerId}`}
              className="rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl overflow-hidden flex flex-col justify-between"
            >
              {/* Card Header */}
              <div className="p-4 sm:p-5 border-b border-slate-800/80 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white text-base shadow-md shrink-0 border border-white/10"
                      style={{ backgroundColor: adapter.brandColor }}
                    >
                      {adapter.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-white text-sm sm:text-base">
                          {adapter.name}
                        </h3>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                          {adapter.apiVersion}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono">
                        Tier: {adapter.developerTier} • {adapter.oauth.environment}
                      </span>
                    </div>
                  </div>

                  {/* Status Badge & Connection Toggle */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        adapter.currentIntegrationStatus === 'CONNECTED'
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          adapter.currentIntegrationStatus === 'CONNECTED' ? 'bg-emerald-400' : 'bg-rose-400'
                        }`}
                      />
                      {adapter.currentIntegrationStatus}
                    </span>

                    <button
                      onClick={() => handleOpenConfig(adapter)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                      title="Configure Developer API Keys"
                    >
                      <Settings className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Rate Limit Gauge (Specification 37) */}
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>
                      Quota Used: <strong className="text-white">{adapter.rateLimits.requestsUsed}</strong> / {adapter.rateLimits.limitPerWindow}
                    </span>
                    <span className="font-mono text-cyan-400">
                      {adapter.rateLimits.requestsRemaining} remaining
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        ratePercent > 80 ? 'bg-rose-500' : ratePercent > 50 ? 'bg-amber-400' : 'bg-purple-500'
                      }`}
                      style={{ width: `${Math.min(100, ratePercent)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Capability Matrix Accordion (Specifications 31, 35) */}
              <div className="p-4 sm:p-5 py-3 space-y-3">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => toggleExpand(adapter.providerId)}
                    className="flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white transition cursor-pointer"
                  >
                    <span>Dynamic Capability Matrix</span>
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  <a
                    href={adapter.documentationUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-purple-400 hover:underline flex items-center gap-1"
                  >
                    <span>Docs</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {isExpanded && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-xs animate-in fade-in">
                    {Object.values(adapter.capabilities).map((cap) => (
                      <div
                        key={cap.key}
                        className="p-2 rounded-lg bg-slate-950/80 border border-slate-800/80 flex items-center justify-between gap-2"
                      >
                        <span className="text-slate-300 text-[11px] truncate">{cap.label}</span>
                        {renderCapabilityStatusBadge(cap.status)}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="p-3 sm:px-5 border-t border-slate-800/80 bg-slate-950/40 flex items-center justify-between gap-2">
                <button
                  onClick={() => m2SocialApiGatewayService.toggleProviderConnection(adapter.providerId)}
                  className="flex-1 py-1.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition"
                >
                  {adapter.currentIntegrationStatus === 'CONNECTED' ? 'Disconnect' : 'Connect'}
                </button>

                <button
                  onClick={() => handleTestApi(adapter)}
                  disabled={isTesting}
                  className="flex-1 py-1.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-purple-600/30 transition"
                >
                  {isTesting ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-white" />
                  )}
                  <span>Test API</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Developer API Configuration Modal (Specification 34, 38) */}
      {editingProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-6 text-white space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black">Configure {editingProvider.name} API</h3>
                  <p className="text-xs text-slate-400">Zero-Plaintext Policy: Secrets encrypted in M2 Vault</p>
                </div>
              </div>
              <button
                onClick={() => setEditingProvider(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveConfig} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Environment</label>
                <select
                  value={configEnvironment}
                  onChange={(e) => setConfigEnvironment(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                >
                  <option value="PRODUCTION">Production Environment</option>
                  <option value="SANDBOX">Sandbox / Testing Environment</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Client ID / App ID</label>
                <input
                  type="text"
                  value={configClientId}
                  onChange={(e) => setConfigClientId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                  placeholder="e.g. 991823901923"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Client Secret (stored encrypted)</label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="password"
                    value={configClientSecret}
                    onChange={(e) => setConfigClientSecret(e.target.value)}
                    placeholder="Enter new secret to re-encrypt (optional)..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">OAuth 2.0 Redirect URI</label>
                <input
                  type="text"
                  value={configRedirectUri}
                  onChange={(e) => setConfigRedirectUri(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                  placeholder="https://..."
                />
              </div>

              <div className="pt-2 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingProvider(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold"
                >
                  Save Configuration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
