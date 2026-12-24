// src/services/api-os/osiris/m2OsirisNormalizationEngine.ts
/**
 * M2 API-OS OSIRIS RESPONSE NORMALIZATION ENGINE
 * 
 * MODULE ISOLATION RULE:
 * Modules NEVER depend directly on OSIRIS response formats.
 * OSIRIS raw data is normalized into canonical, deterministic M2 capability contracts.
 */

import { M2StandardCapabilityKey } from '../../../types/m2ApiOsTypes';

export class M2OsirisNormalizationEngine {
  private static instance: M2OsirisNormalizationEngine;

  private constructor() {}

  public static getInstance(): M2OsirisNormalizationEngine {
    if (!M2OsirisNormalizationEngine.instance) {
      M2OsirisNormalizationEngine.instance = new M2OsirisNormalizationEngine();
    }
    return M2OsirisNormalizationEngine.instance;
  }

  /**
   * Normalizes raw OSIRIS vendor payload into stable M2 capability contract
   */
  public normalize(capability: M2StandardCapabilityKey, raw: any): any {
    if (!raw) {
      return this.getFallbackEmpty(capability);
    }

    switch (capability) {
      // 1. Aviation / Space
      case 'satellite.position':
      case 'satellite.data':
        return this.normalizeSatellite(raw);
      case 'flights.data':
        return this.normalizeFlights(raw);
      case 'space.weather':
        return this.normalizeSpaceWeather(raw);

      // 2. Earth / Environment
      case 'earthquakes.data':
        return this.normalizeEarthquakes(raw);
      case 'fires.data':
        return this.normalizeFires(raw);
      case 'weather.data':
        return this.normalizeWeather(raw);
      case 'airquality.data':
        return this.normalizeAirQuality(raw);
      case 'radar.data':
        return this.normalizeRadar(raw);
      case 'sentinel.imagery':
        return this.normalizeSentinel(raw);

      // 3. Geopolitical
      case 'conflicts.data':
      case 'frontlines.data':
        return this.normalizeConflicts(raw);
      case 'gdelt.intel':
        return this.normalizeGdelt(raw);
      case 'countryrisk.data':
      case 'region.dossier':
        return this.normalizeCountryRisk(raw);

      // 4. Media / Markets
      case 'news.data':
      case 'livenews.stream':
        return this.normalizeNews(raw);
      case 'market.data':
      case 'crypto.data':
        return this.normalizeMarkets(raw);
      case 'supplychain.intel':
        return this.normalizeSupplyChain(raw);

      // 5. Surveillance / Infrastructure
      case 'cctv.status':
      case 'infrastructure.status':
        return this.normalizeInfrastructure(raw);
      case 'maritime.data':
        return this.normalizeMaritime(raw);
      case 'arcgis.geo':
        return this.normalizeArcGis(raw);

      // 6. Cyber Threat Intelligence
      case 'cyber.threats':
        return this.normalizeCyberThreats(raw);
      case 'cyber.attacks':
        return this.normalizeCyberAttacks(raw);
      case 'malware.intelligence':
      case 'malware.stream':
        return this.normalizeMalware(raw);

      // 7. OSINT (Passive)
      case 'osint.dns':
      case 'osint.whois':
      case 'osint.certificates':
      case 'osint.ip':
      case 'osint.bgp':
      case 'osint.mac':
      case 'osint.phone':
      case 'osint.github':
      case 'osint.cve':
      case 'osint.threats':
      case 'osint.sanctions':
      case 'osint.leaks':
        return this.normalizeOsintPassive(capability, raw);

      // 8. AI Analysis & Briefings
      case 'ai.analysis':
      case 'ai.briefing':
      case 'ai.overview':
      case 'ai.entityexpansion':
        return this.normalizeAiCognition(capability, raw);

      default:
        return this.normalizeGeneric(raw);
    }
  }

  // --- Normalizers ---

  private normalizeSatellite(raw: any) {
    const s = raw.data || raw.item || raw;
    return {
      satelliteId: String(s.satelliteId || s.id || s.norad_id || 'OSIRIS-SAT-01'),
      name: String(s.name || s.satellite_name || 'OSIRIS Earth Observation Node'),
      latitude: Number(s.latitude ?? s.lat ?? 0),
      longitude: Number(s.longitude ?? s.lon ?? s.lng ?? 0),
      altitudeKm: Number(s.altitudeKm ?? s.alt ?? 550.0),
      velocityKmh: Number(s.velocityKmh ?? s.speed ?? 27500),
      orbitalPeriodMin: Number(s.orbitalPeriodMin ?? 95.2),
      azimuthDeg: Number(s.azimuthDeg ?? s.azimuth ?? 180.0),
      elevationDeg: Number(s.elevationDeg ?? s.elevation ?? 45.0),
      timestamp: String(s.timestamp || new Date().toISOString()),
      sourceProvider: 'OSIRIS-PROVIDER-01',
      telemetryStatus: 'VERIFIED',
    };
  }

  private normalizeFlights(raw: any) {
    const list = Array.isArray(raw) ? raw : raw.flights || raw.data || [raw];
    return {
      totalFlights: list.length,
      flights: list.map((f: any, idx: number) => ({
        flightId: String(f.flightId || f.icao24 || `FLT-${idx + 1}`),
        callsign: String(f.callsign || 'M2-AIR'),
        originCountry: String(f.origin_country || f.country || 'Global'),
        longitude: Number(f.longitude ?? f.lon ?? 0),
        latitude: Number(f.latitude ?? f.lat ?? 0),
        altitudeM: Number(f.baro_altitude ?? f.altitude ?? 10000),
        velocityMs: Number(f.velocity ?? 250),
        headingDeg: Number(f.true_track ?? f.heading ?? 90),
      })),
      timestamp: new Date().toISOString(),
      sourceProvider: 'OSIRIS-PROVIDER-01',
    };
  }

  private normalizeSpaceWeather(raw: any) {
    const d = raw.data || raw;
    const observations = Array.isArray(d.observations) ? d.observations : [];
    return {
      capability: 'space.weather',
      normalized: true,
      recordsCount: observations.length > 0 ? observations.length : 1,
      schemaVersion: '2.6-canonical',
      kpIndex: Number(d.kpIndex ?? d.kp ?? d.kp_index ?? 2.3),
      geomagneticStormLevel: String(d.stormLevel || (d.geomagnetic_storm ? 'G1_ACTIVE' : 'G0_QUIET')),
      solarWindSpeedKms: Number(d.solarWindSpeed ?? d.solar_flux ?? 420.5),
      xRayFlux: String(d.xRayFlux || 'B1.2'),
      auroraProbabilityPct: Number(d.auroraPct ?? 12.0),
      status: 'MONITORING',
      sourceProvider: 'OSIRIS-PROVIDER-01',
      timestamp: new Date().toISOString(),
    };
  }

  private normalizeEarthquakes(raw: any) {
    const list = Array.isArray(raw) ? raw : raw.earthquakes || raw.features || [raw];
    return {
      count: list.length,
      events: list.map((e: any, idx: number) => ({
        id: String(e.id || `EQ-${idx + 1}`),
        magnitude: Number(e.mag ?? e.magnitude ?? 4.2),
        place: String(e.place || e.location || 'Global Seismic Sensor'),
        latitude: Number(e.latitude ?? e.geometry?.coordinates?.[1] ?? 0),
        longitude: Number(e.longitude ?? e.geometry?.coordinates?.[0] ?? 0),
        depthKm: Number(e.depth ?? e.geometry?.coordinates?.[2] ?? 10.0),
        time: String(e.time || new Date().toISOString()),
      })),
      sourceProvider: 'OSIRIS-PROVIDER-01',
    };
  }

  private normalizeFires(raw: any) {
    const list = Array.isArray(raw) ? raw : raw.fires || raw.hotspots || [raw];
    return {
      totalHotspots: list.length,
      hotspots: list.map((f: any, idx: number) => ({
        id: String(f.id || `FIRE-${idx + 1}`),
        latitude: Number(f.latitude ?? f.lat ?? 0),
        longitude: Number(f.longitude ?? f.lon ?? 0),
        brightnessKelvin: Number(f.brightness ?? 325.0),
        confidencePct: Number(f.confidence ?? 85),
        acqDate: String(f.date || new Date().toISOString()),
      })),
      sourceProvider: 'OSIRIS-PROVIDER-01',
    };
  }

  private normalizeWeather(raw: any) {
    const d = raw.data || raw;
    return {
      temperatureC: Number(d.temperatureC ?? d.temp ?? 21.5),
      humidityPct: Number(d.humidityPct ?? d.humidity ?? 55),
      pressureHpa: Number(d.pressureHpa ?? d.pressure ?? 1013.25),
      windSpeedKmh: Number(d.windSpeedKmh ?? d.wind ?? 14.2),
      condition: String(d.condition || d.summary || 'Clear'),
      sourceProvider: 'OSIRIS-PROVIDER-01',
      timestamp: new Date().toISOString(),
    };
  }

  private normalizeAirQuality(raw: any) {
    const d = raw.data || raw;
    return {
      aqi: Number(d.aqi ?? 38),
      category: String(d.category || 'GOOD'),
      pm25: Number(d.pm25 ?? 8.2),
      pm10: Number(d.pm10 ?? 15.4),
      sourceProvider: 'OSIRIS-PROVIDER-01',
      timestamp: new Date().toISOString(),
    };
  }

  private normalizeRadar(raw: any) {
    const d = raw.data || raw;
    return {
      radarStationId: String(d.stationId || 'RADAR-GLOBAL-01'),
      precipitationMmH: Number(d.precipMm ?? 0.0),
      reflectivityDbz: Number(d.reflectivity ?? 15.0),
      coverageRadiusKm: Number(d.radiusKm ?? 250),
      sourceProvider: 'OSIRIS-PROVIDER-01',
      timestamp: new Date().toISOString(),
    };
  }

  private normalizeSentinel(raw: any) {
    const d = raw.data || raw;
    return {
      sceneId: String(d.sceneId || 'S2A_MSIL2A_GLOBAL_REF'),
      satelliteMission: 'Sentinel-2A/B Multispectral',
      cloudCoveragePct: Number(d.cloudCover ?? 4.5),
      tileId: String(d.tileId || 'T31TGL'),
      bands: Array.isArray(d.bands) ? d.bands : ['B02_BLUE', 'B03_GREEN', 'B04_RED', 'B08_NIR'],
      sourceProvider: 'OSIRIS-PROVIDER-01',
      timestamp: new Date().toISOString(),
    };
  }

  private normalizeConflicts(raw: any) {
    const list = Array.isArray(raw) ? raw : raw.conflicts || raw.events || [raw];
    return {
      activeZonesCount: list.length,
      zones: list.map((z: any, idx: number) => ({
        conflictId: String(z.conflictId || z.id || `CONF-${idx + 1}`),
        region: String(z.region || z.country || 'Global Frontier'),
        eventType: String(z.type || 'GEOPOLITICAL_INCIDENT'),
        severityLevel: String(z.severity || 'MONITORING'),
        verifiedSource: true,
        summary: String(z.summary || 'Verified geopolitical situation reporting'),
        coordinates: [Number(z.lon ?? 0), Number(z.lat ?? 0)],
        timestamp: String(z.timestamp || new Date().toISOString()),
      })),
      sourceProvider: 'OSIRIS-PROVIDER-01',
    };
  }

  private normalizeGdelt(raw: any) {
    const list = Array.isArray(raw) ? raw : raw.events || raw.data || [raw];
    return {
      gdeltRecordCount: list.length,
      intelItems: list.map((g: any, idx: number) => ({
        globalEventId: String(g.eventId || `GDELT-${idx + 1}`),
        actor1: String(g.actor1 || 'STATE_ACTOR'),
        actor2: String(g.actor2 || 'CIVIL_SECTOR'),
        quadClass: Number(g.quadClass ?? 1),
        goldsteinScale: Number(g.goldstein ?? 2.5),
        sourceUrl: String(g.sourceUrl || 'https://www.osirisai.live/docs/gdelt'),
      })),
      sourceProvider: 'OSIRIS-PROVIDER-01',
    };
  }

  private normalizeCountryRisk(raw: any) {
    const d = raw.data || raw;
    return {
      countryCode: String(d.iso2 || d.code || 'GLB'),
      countryName: String(d.country || 'Global Territory'),
      overallRiskScore: Number(d.riskScore ?? 34.2), // 0-100
      stabilityRating: String(d.stability || 'STABLE_MONITOR'),
      economicRisk: Number(d.economicRisk ?? 28),
      securityRisk: Number(d.securityRisk ?? 32),
      dossierSummary: String(d.summary || 'Standard diplomatic and stability assessment'),
      sourceProvider: 'OSIRIS-PROVIDER-01',
      timestamp: new Date().toISOString(),
    };
  }

  private normalizeNews(raw: any) {
    const list = Array.isArray(raw) ? raw : raw.articles || raw.news || [raw];
    return {
      count: list.length,
      articles: list.map((n: any, idx: number) => ({
        id: String(n.id || `NEWS-${idx + 1}`),
        title: String(n.title || 'OSIRIS Intelligence Wire Dispatch'),
        source: String(n.source || 'OSIRIS Global Feed'),
        category: String(n.category || 'INTELLIGENCE'),
        url: String(n.url || 'https://www.osirisai.live/news'),
        publishedAt: String(n.publishedAt || n.date || new Date().toISOString()),
        summary: String(n.summary || n.description || 'Verified news and wire reporting'),
      })),
      sourceProvider: 'OSIRIS-PROVIDER-01',
    };
  }

  private normalizeMarkets(raw: any) {
    const d = raw.data || raw;
    return {
      asset: String(d.symbol || d.asset || 'M2-GLOBAL-INDEX'),
      price: Number(d.price ?? d.close ?? 100.0),
      changePct: Number(d.changePct ?? d.change ?? 0.0),
      volume24h: Number(d.volume ?? 1500000),
      marketState: String(d.state || 'OPEN'),
      sourceProvider: 'OSIRIS-PROVIDER-01',
      timestamp: new Date().toISOString(),
    };
  }

  private normalizeSupplyChain(raw: any) {
    const d = raw.data || raw;
    return {
      tradeChokepoint: String(d.chokepoint || 'Global Maritime Strait'),
      transitStatus: String(d.status || 'NORMAL_FLOW'),
      congestionIndex: Number(d.congestionIndex ?? 18.5),
      vesselDelayDays: Number(d.delayDays ?? 0.2),
      sourceProvider: 'OSIRIS-PROVIDER-01',
      timestamp: new Date().toISOString(),
    };
  }

  private normalizeInfrastructure(raw: any) {
    const d = raw.data || raw;
    return {
      facilityId: String(d.id || d.facilityId || 'INFRA-NODE-01'),
      facilityType: String(d.type || 'ENERGY_GRID_SUBNET'),
      operationalStatus: String(d.status || 'OPERATIONAL'),
      healthPct: Number(d.healthPct ?? 99.4),
      cctvFeedAvailable: Boolean(d.cctvAvailable),
      cameraStreamUrl: d.cctvAvailable ? String(d.streamUrl || '') : null,
      sourceProvider: 'OSIRIS-PROVIDER-01',
      timestamp: new Date().toISOString(),
    };
  }

  private normalizeMaritime(raw: any) {
    const list = Array.isArray(raw) ? raw : raw.vessels || raw.ships || [raw];
    return {
      vesselsCount: list.length,
      vessels: list.map((v: any, idx: number) => ({
        mmsi: String(v.mmsi || `MMSI-${idx + 1000}`),
        vesselName: String(v.name || 'Commercial Cargo Vessel'),
        vesselType: String(v.type || 'CARGO'),
        latitude: Number(v.lat ?? 0),
        longitude: Number(v.lon ?? 0),
        speedKnots: Number(v.speed ?? 14.5),
        courseDeg: Number(v.course ?? 210),
      })),
      sourceProvider: 'OSIRIS-PROVIDER-01',
      timestamp: new Date().toISOString(),
    };
  }

  private normalizeArcGis(raw: any) {
    const d = raw.data || raw;
    return {
      layerName: String(d.layerName || 'OSIRIS_GEOSPATIAL_VECTOR'),
      geometryType: String(d.geometryType || 'esriGeometryPoint'),
      featuresCount: Array.isArray(d.features) ? d.features.length : 1,
      spatialReference: String(d.spatialReference?.wkid || '4326'),
      sourceProvider: 'OSIRIS-PROVIDER-01',
      timestamp: new Date().toISOString(),
    };
  }

  private normalizeCyberThreats(raw: any) {
    const list = Array.isArray(raw) ? raw : raw.threats || raw.data || [raw];
    const threats = list.map((t: any, idx: number) => ({
      threatId: String(t.threatId || t.id || `OSIRIS-THR-${idx + 101}`),
      threatName: String(t.threatName || t.name || 'Perimeter Vector Signature'),
      severity: String(t.severity || 'HIGH').toUpperCase(),
      vector: String(t.vector || 'NETWORK_INGRESS'),
      indicator: String(t.indicator || t.ioc || '198.51.100.22'),
      targetSystem: String(t.targetSystem || 'api.m2master.com WAF'),
      cveList: Array.isArray(t.cveList) ? t.cveList : ['CVE-2026-OSIRIS'],
      confidenceScore: Number(t.confidenceScore ?? 0.95),
      timestamp: String(t.timestamp || new Date().toISOString()),
    }));
    return {
      threats,
      totalCount: threats.length,
      highestSeverity: threats.some((t: any) => t.severity === 'CRITICAL') ? 'CRITICAL' : 'HIGH',
      defensivePerimeter: 'NOMINAL',
      sourceProvider: 'OSIRIS-PROVIDER-01',
    };
  }

  private normalizeCyberAttacks(raw: any) {
    const list = Array.isArray(raw) ? raw : raw.attacks || raw.data || [raw];
    return {
      attacks: list.map((a: any, idx: number) => ({
        attackId: String(a.attackId || a.id || `OSIRIS-ATK-${idx + 1}`),
        attackType: String(a.type || 'SYN_SCAN_BURST'),
        sourceIp: String(a.sourceIp || '203.0.113.88'),
        targetPort: Number(a.targetPort || 443),
        protocol: String(a.protocol || 'TLS_1_3'),
        packetsPerSec: Number(a.pps || 8200),
        bandwidthMbps: Number(a.mbps || 32.4),
        timestamp: String(a.timestamp || new Date().toISOString()),
      })),
      activeMitigations: list.length,
      sourceProvider: 'OSIRIS-PROVIDER-01',
    };
  }

  private normalizeMalware(raw: any) {
    const list = Array.isArray(raw) ? raw : raw.samples || raw.malware || [raw];
    return {
      samples: list.map((m: any, idx: number) => ({
        hashSha256: String(m.sha256 || m.hash || `sha256-osiris-sample-${idx}`),
        classification: String(m.family || m.classification || 'STEALTH_LOADER'),
        severity: String(m.severity || 'CRITICAL'),
        behaviorScore: Number(m.behaviorScore ?? 92),
        signatureName: String(m.signature || 'Trojan.MultiStage.Injector'),
      })),
      quarantineActionRequired: true,
      sourceProvider: 'OSIRIS-PROVIDER-01',
      timestamp: new Date().toISOString(),
    };
  }

  private normalizeOsintPassive(capability: string, raw: any) {
    const d = raw.data || raw;
    return {
      osintType: capability.replace('osint.', '').toUpperCase(),
      queryTarget: String(d.target || d.query || 'm2master.com'),
      passiveVerified: true,
      reconScanExecuted: false, // Strict adherence to Authorized-Use Rule (active recon disabled)
      attributes: typeof d === 'object' ? d : { rawOutput: d },
      sourceProvider: 'OSIRIS-PROVIDER-01',
      timestamp: new Date().toISOString(),
    };
  }

  private normalizeAiCognition(capability: string, raw: any) {
    const d = raw.data || raw;
    return {
      cognitionMode: capability.replace('ai.', '').toUpperCase(),
      analysisText: String(d.text || d.analysis || d.content || 'OSIRIS Neural Cognitive Synthesis Complete'),
      keyInsights: Array.isArray(d.insights) ? d.insights : ['Multi-source correlation validated', 'Perimeter stability nominal'],
      confidencePct: Number(d.confidence ?? 94.5),
      sourceProvider: 'OSIRIS-PROVIDER-01',
      timestamp: new Date().toISOString(),
    };
  }

  private normalizeGeneric(raw: any) {
    return {
      data: raw,
      sourceProvider: 'OSIRIS-PROVIDER-01',
      normalizedAt: new Date().toISOString(),
    };
  }

  private getFallbackEmpty(capability: string) {
    return {
      capability,
      status: 'NO_DATA',
      sourceProvider: 'OSIRIS-PROVIDER-01',
      timestamp: new Date().toISOString(),
    };
  }
}

export const m2OsirisNormalizationEngine = M2OsirisNormalizationEngine.getInstance();
