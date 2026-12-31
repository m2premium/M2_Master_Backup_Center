// src/components/m2module/M2FatherTrackingGoogleMap.tsx
// Official Google Maps Platform integration using @vis.gl/react-google-maps and
// @googlemaps/markerclusterer with AdvancedMarkerElement.
// Reads VITE_GOOGLE_MAPS_API_KEY from environment (zero hardcoded keys).
// Displays strictly real, valid, non-fabricated, consent-permitted Child App GPS markers.

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map,
  Pin,
  useMap,
} from '@vis.gl/react-google-maps';
import type { Marker as ClusterMarker, MarkerClusterer as MarkerClustererInstance } from '@googlemaps/markerclusterer';
import { ExternalLink, MapPin, RefreshCw, ShieldAlert } from 'lucide-react';
import { useFatherTrackerAccess } from './M2FatherTrackerAccessGate';

export interface TrackingMapMarkerItem {
  appRegistrationId: string;
  registrationId: string;
  appName: string;
  platform: string;
  environment: string;
  status: string;
  monitorState: string;
  locationState: 'LOCATION_AVAILABLE' | 'LOCATION_STALE' | 'APP_OFFLINE';
  latitude: number;
  longitude: number;
  accuracyMeters: number | null;
  capturedAt: string | null;
  city: string | null;
  country: string | null;
  isStale: boolean;
}

interface MapStateCounts {
  LOCATION_AVAILABLE: number;
  LOCATION_PERMISSION_DENIED: number;
  LOCATION_UNAVAILABLE: number;
  LOCATION_STALE: number;
  APP_OFFLINE: number;
  LOCATION_NOT_CONFIGURED: number;
}

interface M2FatherTrackingGoogleMapProps {
  onOpenAppDashboard: (appId: string) => void;
  refreshSignal?: number;
}

const DEFAULT_CENTER = { lat: 9.082, lng: 8.6753 };
const MAPS_API_KEY = (import.meta.env?.VITE_GOOGLE_MAPS_API_KEY || '').trim();

const ClusteredMarkersLayer: React.FC<{
  markers: TrackingMapMarkerItem[];
  onSelect: (m: TrackingMapMarkerItem) => void;
}> = ({ markers, onSelect }) => {
  const map = useMap();
  const clustererRef = useRef<MarkerClustererInstance | null>(null);
  const markerMapRef = useRef<Record<string, ClusterMarker>>({});

  useEffect(() => {
    if (!map) return;
    let cancelled = false;
    void import('@googlemaps/markerclusterer').then((mod) => {
      if (cancelled || clustererRef.current) return;
      const ClustererCtor =
        mod.MarkerClusterer || (mod as unknown as { default?: { MarkerClusterer?: typeof mod.MarkerClusterer } }).default?.MarkerClusterer;
      if (ClustererCtor) {
        clustererRef.current = new ClustererCtor({ map });
        const activeInstances = markers
          .map((m) => markerMapRef.current[m.appRegistrationId])
          .filter((inst): inst is ClusterMarker => Boolean(inst));
        if (activeInstances.length > 0) {
          clustererRef.current.addMarkers(activeInstances);
        }
      }
    });
    return () => {
      cancelled = true;
      clustererRef.current?.clearMarkers();
    };
  }, [map]);

  useEffect(() => {
    const clusterer = clustererRef.current;
    if (!clusterer) return;
    clusterer.clearMarkers();
    const activeInstances = markers
      .map((m) => markerMapRef.current[m.appRegistrationId])
      .filter((inst): inst is ClusterMarker => Boolean(inst));
    if (activeInstances.length > 0) {
      clusterer.addMarkers(activeInstances);
    }
  }, [markers]);

  useEffect(() => {
    if (!map || markers.length === 0) return;
    if (markers.length === 1) {
      map.panTo({ lat: markers[0].latitude, lng: markers[0].longitude });
      map.setZoom(12);
      return;
    }
    const bounds = new google.maps.LatLngBounds();
    for (const m of markers) {
      bounds.extend({ lat: m.latitude, lng: m.longitude });
    }
    map.fitBounds(bounds, 60);
  }, [map, markers]);

  const setMarkerRef = useCallback((instance: ClusterMarker | null, id: string) => {
    if (instance) {
      markerMapRef.current[id] = instance;
    } else {
      delete markerMapRef.current[id];
    }
  }, []);

  return (
    <>
      {markers.map((m) => {
        const bg =
          m.locationState === 'LOCATION_AVAILABLE'
            ? '#10b981'
            : m.locationState === 'LOCATION_STALE'
            ? '#f59e0b'
            : '#64748b';
        return (
          <AdvancedMarker
            key={m.appRegistrationId}
            position={{ lat: m.latitude, lng: m.longitude }}
            title={`${m.appName} (${m.appRegistrationId})`}
            ref={(el) => setMarkerRef(el as ClusterMarker | null, m.appRegistrationId)}
            onClick={() => onSelect(m)}
          >
            <Pin background={bg} borderColor="#0f172a" glyphColor="#ffffff" />
          </AdvancedMarker>
        );
      })}
    </>
  );
};

export const M2FatherTrackingGoogleMap: React.FC<M2FatherTrackingGoogleMapProps> = ({
  onOpenAppDashboard,
  refreshSignal = 0,
}) => {
  const { getAuthHeaders, handleUnauthorized } = useFatherTrackerAccess();
  const [markers, setMarkers] = useState<TrackingMapMarkerItem[]>([]);
  const [counts, setCounts] = useState<MapStateCounts>({
    LOCATION_AVAILABLE: 0,
    LOCATION_PERMISSION_DENIED: 0,
    LOCATION_UNAVAILABLE: 0,
    LOCATION_STALE: 0,
    APP_OFFLINE: 0,
    LOCATION_NOT_CONFIGURED: 0,
  });
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<
    'ALL' | 'LOCATION_AVAILABLE' | 'LOCATION_STALE' | 'APP_OFFLINE'
  >('ALL');
  const [selected, setSelected] = useState<TrackingMapMarkerItem | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadMarkers = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/m2-child-tracking/maps/markers', {
        headers: { ...getAuthHeaders() },
        cache: 'no-store',
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!res.ok) {
        setErrorMsg('Failed to retrieve geolocation marker feed.');
        return;
      }
      const data = await res.json();
      if (data?.success) {
        setMarkers(Array.isArray(data.markers) ? data.markers : []);
        if (data.stateCounts) {
          setCounts(data.stateCounts);
        }
      }
    } catch {
      setErrorMsg('Network error loading geolocation markers.');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders, handleUnauthorized]);

  useEffect(() => {
    void loadMarkers();
  }, [loadMarkers, refreshSignal]);

  const filteredMarkers = useMemo(() => {
    if (statusFilter === 'ALL') return markers;
    return markers.filter((m) => m.locationState === statusFilter);
  }, [markers, statusFilter]);

  return (
    <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-emerald-400" />
          <h3 className="text-sm font-bold text-white">Live Geolocation Map</h3>
          <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300">
            {filteredMarkers.length} marker{filteredMarkers.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            <option value="ALL">All Permitted Locations</option>
            <option value="LOCATION_AVAILABLE">Location Available</option>
            <option value="LOCATION_STALE">Location Stale</option>
            <option value="APP_OFFLINE">App Offline (Last Known)</option>
          </select>
          <button
            type="button"
            onClick={() => void loadMarkers()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Explicit 6-State Geolocation Status Strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-2.5 py-1.5 text-[11px]">
          <div className="text-emerald-300 font-semibold">{counts.LOCATION_AVAILABLE}</div>
          <div className="text-slate-400">Location Available</div>
        </div>
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-2.5 py-1.5 text-[11px]">
          <div className="text-amber-300 font-semibold">{counts.LOCATION_STALE}</div>
          <div className="text-slate-400">Location Stale</div>
        </div>
        <div className="rounded-lg border border-red-500/30 bg-red-500/5 px-2.5 py-1.5 text-[11px]">
          <div className="text-red-300 font-semibold">{counts.LOCATION_PERMISSION_DENIED}</div>
          <div className="text-slate-400">Permission Denied</div>
        </div>
        <div className="rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1.5 text-[11px]">
          <div className="text-slate-200 font-semibold">{counts.LOCATION_UNAVAILABLE}</div>
          <div className="text-slate-400">Unavailable</div>
        </div>
        <div className="rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1.5 text-[11px]">
          <div className="text-slate-200 font-semibold">{counts.APP_OFFLINE}</div>
          <div className="text-slate-400">App Offline</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/40 px-2.5 py-1.5 text-[11px]">
          <div className="text-slate-300 font-semibold">{counts.LOCATION_NOT_CONFIGURED}</div>
          <div className="text-slate-400">Not Configured</div>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          {errorMsg}
        </div>
      )}

      {!MAPS_API_KEY ? (
        <div className="flex h-[240px] w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-900/50 px-6 text-center">
          <ShieldAlert className="mb-2 h-6 w-6 text-amber-400" />
          <p className="text-xs font-semibold text-white">
            Map not configured
          </p>
          <p className="mt-1 max-w-md text-[11px] text-slate-400">
            Activate Google Maps via <span className="font-semibold text-slate-200">Settings → Google Maps</span> or set{' '}
            <span className="font-mono text-slate-200">VITE_GOOGLE_MAPS_API_KEY</span> in{' '}
            <span className="font-semibold text-slate-200">Settings → Secrets</span>. No simulated map data or fake locations are displayed.
          </p>
        </div>
      ) : filteredMarkers.length === 0 ? (
        <div className="flex h-[240px] w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-900/50 px-6 text-center">
          <MapPin className="mb-2 h-6 w-6 text-slate-500" />
          <p className="text-xs font-semibold text-white">
            No valid permitted GPS coordinates available
          </p>
          <p className="mt-1 max-w-md text-[11px] text-slate-400">
            Markers appear only after a registered Child App submits consent-granted GPS telemetry
            matching the selected filter. Static site reference coordinates are never fabricated as
            live locations.
          </p>
        </div>
      ) : (
        <div className="h-[380px] w-full overflow-hidden rounded-xl border border-slate-800">
          <APIProvider apiKey={MAPS_API_KEY}>
            <Map
              defaultCenter={DEFAULT_CENTER}
              defaultZoom={4}
              mapId="DEMO_MAP_ID"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              gestureHandling="greedy"
              style={{ width: '100%', height: '100%' }}
            >
              <ClusteredMarkersLayer
                markers={filteredMarkers}
                onSelect={(m) => setSelected(m)}
              />
              {selected && (
                <InfoWindow
                  position={{ lat: selected.latitude, lng: selected.longitude }}
                  onCloseClick={() => setSelected(null)}
                >
                  <div className="min-w-[200px] p-1 text-slate-900">
                    <div className="text-xs font-bold">{selected.appName}</div>
                    <div className="font-mono text-[10px] text-slate-600">
                      {selected.appRegistrationId}
                    </div>
                    <div className="mt-1.5 space-y-0.5 text-[11px]">
                      <div>
                        <span className="font-semibold">State:</span> {selected.locationState}
                      </div>
                      <div>
                        <span className="font-semibold">Accuracy:</span>{' '}
                        {selected.accuracyMeters !== null
                          ? `±${Math.round(selected.accuracyMeters)} m`
                          : 'Unknown'}
                      </div>
                      <div>
                        <span className="font-semibold">Updated:</span>{' '}
                        {selected.capturedAt
                          ? new Date(selected.capturedAt).toLocaleString()
                          : 'Unknown'}
                      </div>
                      {selected.isStale && (
                        <div className="font-semibold text-amber-700">
                          Stale or offline last-known position
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenAppDashboard(selected.appRegistrationId)}
                      className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded bg-slate-900 px-2 py-1 text-[11px] font-semibold text-white hover:bg-slate-800 cursor-pointer"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>Open App Dashboard</span>
                    </button>
                  </div>
                </InfoWindow>
              )}
            </Map>
          </APIProvider>
        </div>
      )}
    </div>
  );
};
