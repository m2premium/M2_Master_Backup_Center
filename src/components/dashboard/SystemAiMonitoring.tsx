// src/components/dashboard/SystemAiMonitoring.tsx
// =========================================================================
// M2 SINGLE CMD — SYSTEM AI MONITORING (DASHBOARD STATUS INDICATOR ONLY)
//
// Displays:
// • One clean Dashboard Status indicator (HEALTHY | WARNING | CRITICAL | OFFLINE | UNKNOWN)
//   derived from real API-OS, health monitor, and crash isolation evidence
// • Last-verified timestamp from active background polling
// • All detailed diagnostics, logs, slots, and controls are hidden from UI
// =========================================================================

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Cpu } from 'lucide-react';
import { m2ApiKernel } from '../../services/api-os/m2ApiKernel';
import { m2ProviderRegistry } from '../../services/api-os/m2ProviderRegistry';
import { m2ApiHealthMonitor } from '../../services/api-os/m2ApiHealthMonitor';
import { m2CrashIsolationLayer } from '../../services/m2CrashIsolationLayer';
import { M2ProviderSlot, M2ApiOsSystemMetrics } from '../../types/m2ApiOsTypes';

export type SystemAiDashboardStatusLevel =
  | 'HEALTHY'
  | 'WARNING'
  | 'CRITICAL'
  | 'OFFLINE'
  | 'UNKNOWN';

interface SystemAiMonitoringProps {
  className?: string;
  onNavigateToTab?: (tab: string) => void;
  compact?: boolean;
}

export const SystemAiMonitoring: React.FC<SystemAiMonitoringProps> = ({
  className = '',
}) => {
  const [metrics, setMetrics] = useState<M2ApiOsSystemMetrics | null>(() => {
    try {
      return m2ApiKernel.getSystemMetrics();
    } catch {
      return null;
    }
  });
  const [slots, setSlots] = useState<M2ProviderSlot[]>(() => {
    try {
      return m2ProviderRegistry.getAllSlots();
    } catch {
      return [];
    }
  });
  const [lastVerifiedAt, setLastVerifiedAt] = useState<string | null>(() => {
    try {
      return m2ProviderRegistry.getAllSlots().length > 0
        ? new Date().toLocaleTimeString()
        : null;
    } catch {
      return null;
    }
  });

  // Background state synchronization from API-OS, Health Monitor & Crash Isolation services
  const refreshStats = useCallback(() => {
    try {
      const nextMetrics = m2ApiKernel.getSystemMetrics();
      const nextSlots = m2ProviderRegistry.getAllSlots();
      setMetrics(nextMetrics);
      setSlots([...nextSlots]);
      if (nextSlots.length > 0 && nextMetrics) {
        setLastVerifiedAt(new Date().toLocaleTimeString());
      }
    } catch {
      setMetrics(null);
      setSlots([]);
    }
  }, []);

  // Live background verification polling interval
  useEffect(() => {
    const interval = setInterval(() => {
      refreshStats();
    }, 4000);
    return () => clearInterval(interval);
  }, [refreshStats]);

  // Compute canonical dashboard status strictly from real verified evidence
  const dashboardStatus = useMemo<{
    level: SystemAiDashboardStatusLevel;
    badgeClasses: string;
    dotClasses: string;
    pingClasses: string;
  }>(() => {
    if (!metrics || !Array.isArray(slots) || slots.length === 0) {
      return {
        level: 'UNKNOWN',
        badgeClasses: 'bg-slate-900 border-slate-600/50 text-slate-300',
        dotClasses: 'bg-slate-400',
        pingClasses: 'bg-slate-500',
      };
    }

    const aiSnapshot = m2CrashIsolationLayer.getSnapshot();
    const slotReports = slots.map((slot) => m2ApiHealthMonitor.evaluateSlotHealth(slot));
    const activeNonStubReports = slotReports.filter((r) => r.status !== 'INACTIVE_STUB');

    const openBreakersCount = slots.filter((s) => s.circuitBreaker.state === 'OPEN').length;
    const halfOpenBreakersCount = slots.filter((s) => s.circuitBreaker.state === 'HALF_OPEN').length;
    const unavailableCount = activeNonStubReports.filter((r) => r.status === 'UNAVAILABLE').length;
    const degradedCount = activeNonStubReports.filter((r) => r.status === 'DEGRADED').length;

    const isAllOffline =
      activeNonStubReports.length > 0 && unavailableCount === activeNonStubReports.length;

    if (isAllOffline || aiSnapshot.aiStatus === 'OFFLINE') {
      return {
        level: 'OFFLINE',
        badgeClasses: 'bg-slate-950 border-slate-500/50 text-slate-300',
        dotClasses: 'bg-slate-400',
        pingClasses: 'bg-slate-400',
      };
    }

    if (
      openBreakersCount > 0 ||
      aiSnapshot.circuitBreaker.state === 'OPEN' ||
      aiSnapshot.coreStatus === 'CRITICAL'
    ) {
      return {
        level: 'CRITICAL',
        badgeClasses:
          'bg-rose-950 border-rose-500/50 text-rose-300 shadow-[0_0_10px_rgba(244,63,94,0.25)]',
        dotClasses: 'bg-rose-300',
        pingClasses: 'bg-rose-400',
      };
    }

    if (
      degradedCount > 0 ||
      halfOpenBreakersCount > 0 ||
      aiSnapshot.circuitBreaker.state === 'HALF_OPEN' ||
      aiSnapshot.coreStatus === 'DEGRADED' ||
      aiSnapshot.aiStatus === 'LIMITED' ||
      aiSnapshot.aiStatus === 'QUOTA_LIMITED' ||
      aiSnapshot.aiStatus === 'RECOVERING'
    ) {
      return {
        level: 'WARNING',
        badgeClasses:
          'bg-amber-950 border-amber-500/40 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.25)]',
        dotClasses: 'bg-amber-300',
        pingClasses: 'bg-amber-400',
      };
    }

    return {
      level: 'HEALTHY',
      badgeClasses:
        'bg-emerald-950 border-emerald-500/40 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.25)]',
      dotClasses: 'bg-emerald-300',
      pingClasses: 'bg-emerald-400',
    };
  }, [metrics, slots]);

  return (
    <div
      id="system-ai-monitoring-component"
      className={`m2-card-engine rounded-2xl border border-blue-400/10 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-4 sm:p-5 shadow-[0_6px_16px_-3px_rgba(37,99,235,0.36),0_0_12px_rgba(59,130,246,0.24)] font-sans relative overflow-hidden transition-colors duration-75 ${className}`}
    >
      <div className="flex items-center justify-between gap-3 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 border border-cyan-500/40 text-cyan-400 shadow-md">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
              System AI Monitoring
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              {lastVerifiedAt ? `Last verified: ${lastVerifiedAt}` : 'Awaiting verification'}
            </p>
          </div>
        </div>

        <span
          className={`px-3 py-1 rounded-full font-mono text-xs font-bold flex items-center gap-2 border ${dashboardStatus.badgeClasses}`}
        >
          <span className="relative flex h-2.5 w-2.5 items-center justify-center shrink-0">
            {dashboardStatus.level !== 'OFFLINE' && dashboardStatus.level !== 'UNKNOWN' && (
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-95 duration-1000 ${dashboardStatus.pingClasses}`}
              />
            )}
            <span
              className={`relative inline-flex rounded-full h-1.5 w-1.5 ${dashboardStatus.dotClasses}`}
            />
          </span>
          {dashboardStatus.level}
        </span>
      </div>
    </div>
  );
};

export default SystemAiMonitoring;
