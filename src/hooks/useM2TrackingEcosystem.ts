// src/hooks/useM2TrackingEcosystem.ts
// Shared React hook consuming the single authoritative M2 Tracking Ecosystem state
// across Dashboard, Control Panel, Child Tracker, Global Communication, and Satellite.
// SSR-safe: network fetch & EventSource SSE run strictly inside useEffect.

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildUnifiedEcosystemSnapshot,
  M2TrackingEcosystemSnapshot,
} from '../services/m2TrackingEcosystemSync';
import { m2UniversalChildTrackingApiProvider } from '../services/m2UniversalChildTrackingApiProvider';

export interface UseM2TrackingEcosystemResult {
  snapshot: M2TrackingEcosystemSnapshot;
  loading: boolean;
  error: string | null;
  connectedLive: boolean;
  refresh: () => Promise<void>;
}

function buildFallbackSnapshot(): M2TrackingEcosystemSnapshot {
  const list = m2UniversalChildTrackingApiProvider.listChildAppsMonitoringCards({});
  const hasMapsKey =
    typeof import.meta !== 'undefined' &&
    Boolean((import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY?.trim?.());
  return buildUnifiedEcosystemSnapshot({
    allCards: list.apps,
    googleMapsConfigured: hasMapsKey,
    durablePersistenceEnabled: false,
  });
}

export function useM2TrackingEcosystem(): UseM2TrackingEcosystemResult {
  const [snapshot, setSnapshot] = useState<M2TrackingEcosystemSnapshot>(() =>
    buildFallbackSnapshot()
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [connectedLive, setConnectedLive] = useState<boolean>(false);
  const mountedRef = useRef(true);

  const refresh = useCallback(async () => {
    if (typeof window === 'undefined' || typeof fetch === 'undefined') return;
    setLoading(true);
    try {
      const res = await fetch('/api/m2-child-tracking/ecosystem/state', {
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      if (mountedRef.current && data?.success && data.snapshot) {
        setSnapshot(data.snapshot);
        setError(null);
      }
    } catch (err: any) {
      if (mountedRef.current) {
        setError(err?.message || 'Unable to reach central tracking state.');
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void refresh();

    if (typeof window === 'undefined' || typeof EventSource === 'undefined') {
      return () => {
        mountedRef.current = false;
      };
    }

    let es: EventSource | null = null;
    try {
      es = new EventSource('/api/m2-child-tracking/ecosystem/events');
      es.addEventListener('connected', () => {
        if (mountedRef.current) {
          setConnectedLive(true);
          void refresh();
        }
      });
      es.addEventListener('ecosystem_event', () => {
        if (mountedRef.current) {
          void refresh();
        }
      });
      es.onerror = () => {
        if (mountedRef.current) {
          setConnectedLive(false);
        }
      };
    } catch {
      if (mountedRef.current) {
        setConnectedLive(false);
      }
    }

    return () => {
      mountedRef.current = false;
      if (es) {
        es.close();
      }
    };
  }, [refresh]);

  return { snapshot, loading, error, connectedLive, refresh };
}
