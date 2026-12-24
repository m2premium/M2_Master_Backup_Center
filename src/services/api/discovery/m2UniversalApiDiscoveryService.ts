// src/services/api/discovery/m2UniversalApiDiscoveryService.ts
/**
 * M2 UNIVERSAL API DISCOVERY SERVICE
 * 
 * Searches machine-readable catalogs, public directories, OpenAPI/Swagger specs,
 * and user-supplied documentation. Matches by intent, capability, compatibility,
 * availability, version, and auth requirements.
 */

import {
  ApiDiscoveryCandidate,
  ApiDiscoverySource,
} from '../../../types/m2UniversalApiDiscoveryTypes';
import {
  ApiCapabilityCategory,
  ApiRegistryEntry,
} from '../../../types/m2UniversalApiEngineTypes';
import { m2ApiRegistryVault } from '../m2ApiRegistryVault';

/**
 * Curated, authoritative baseline catalog of legitimate public APIs
 * ready for verified automated discovery and onboarding.
 */
const CURATED_DISCOVERY_CATALOG: ApiDiscoveryCandidate[] = [
  {
    candidateId: 'cand-open-meteo',
    providerId: 'open-meteo-weather',
    providerName: 'Open-Meteo Global Forecast',
    apiName: 'Open-Meteo High-Resolution Weather API',
    version: 'v1.4',
    description: 'Accurate global weather forecasts, hourly temperatures, and air quality telemetry without mandatory keys for open research.',
    source: 'OFFICIAL_DOCS',
    sourceUrl: 'https://open-meteo.com',
    docsUrl: 'https://open-meteo.com/en/docs',
    specUrl: 'https://open-meteo.com/openapi.json',
    protocol: 'REST',
    capabilities: ['WEATHER', 'DATA ACCESS' as any],
    baseUrl: 'https://api.open-meteo.com/v1',
    endpoints: [
      {
        endpointId: 'ep-om-forecast',
        name: 'Get Hourly & Daily Forecast',
        path: '/forecast',
        method: 'GET',
        description: 'Retrieve real-time weather metrics by latitude/longitude coordinates.',
        requiredPermissions: ['NETWORK', 'READ'],
        timeoutMs: 8000,
        cacheTtlSeconds: 1800,
        isOfflineEligible: true,
      },
    ],
    authMethod: 'NONE',
    requiredPermissions: ['NETWORK', 'READ'],
    discoveredAt: new Date().toISOString(),
    intentMatchScore: 0.98,
    tags: ['weather', 'forecast', 'climate', 'temperature', 'geospatial'],
  },
  {
    candidateId: 'cand-rest-countries',
    providerId: 'rest-countries-v3',
    providerName: 'REST Countries Worldwide Data',
    apiName: 'REST Countries Geopolitical Intelligence API',
    version: 'v3.1',
    description: 'Authoritative data on world nations, ISO country codes, borders, timezones, and currencies.',
    source: 'PUBLIC_DIRECTORY',
    sourceUrl: 'https://restcountries.com',
    docsUrl: 'https://gitlab.com/restcountries/restcountries',
    protocol: 'REST',
    capabilities: ['KNOWLEDGE_RESEARCH', 'DATA ACCESS' as any],
    baseUrl: 'https://restcountries.com/v3.1',
    endpoints: [
      {
        endpointId: 'ep-rc-name',
        name: 'Search Country by Name',
        path: '/name/{name}',
        method: 'GET',
        description: 'Search country metadata and economic indicators.',
        requiredPermissions: ['NETWORK', 'READ'],
        timeoutMs: 6000,
        cacheTtlSeconds: 86400,
        isOfflineEligible: true,
      },
    ],
    authMethod: 'NONE',
    requiredPermissions: ['NETWORK', 'READ'],
    discoveredAt: new Date().toISOString(),
    intentMatchScore: 0.92,
    tags: ['countries', 'geopolitical', 'demographics', 'currency', 'travel'],
  },
  {
    candidateId: 'cand-coingecko',
    providerId: 'coingecko-crypto',
    providerName: 'CoinGecko Digital Assets',
    apiName: 'CoinGecko Global Cryptocurrency & Market API',
    version: 'v3',
    description: 'Real-time cryptocurrency exchange rates, liquidity data, volume charts, and market capitalization.',
    source: 'OFFICIAL_DOCS',
    sourceUrl: 'https://www.coingecko.com',
    docsUrl: 'https://www.coingecko.com/api/documentation',
    protocol: 'REST',
    capabilities: ['FINANCE_DATA', 'DATA ACCESS' as any],
    baseUrl: 'https://api.coingecko.com/api/v3',
    endpoints: [
      {
        endpointId: 'ep-cg-price',
        name: 'Simple Token Price',
        path: '/simple/price',
        method: 'GET',
        description: 'Fetch current asset spot prices across fiat pairs.',
        requiredPermissions: ['NETWORK', 'READ'],
        timeoutMs: 8000,
        cacheTtlSeconds: 120,
        isOfflineEligible: false,
      },
    ],
    authMethod: 'API_KEY',
    requiredPermissions: ['NETWORK', 'READ'],
    discoveredAt: new Date().toISOString(),
    intentMatchScore: 0.95,
    tags: ['crypto', 'finance', 'market', 'bitcoin', 'tokens'],
  },
  {
    candidateId: 'cand-duckduckgo-instant',
    providerId: 'duckduckgo-search',
    providerName: 'DuckDuckGo Zero-Click Search',
    apiName: 'DuckDuckGo Instant Answer Knowledge API',
    version: 'v1.0',
    description: 'Privacy-focused instant search definitions, topic summaries, and official disambiguation links.',
    source: 'AUTHORIZED_WEB_SEARCH',
    sourceUrl: 'https://duckduckgo.com',
    docsUrl: 'https://duckduckgo.com/api',
    protocol: 'REST',
    capabilities: ['SEARCH_ENGINE', 'KNOWLEDGE_RESEARCH'],
    baseUrl: 'https://api.duckduckgo.com',
    endpoints: [
      {
        endpointId: 'ep-ddg-search',
        name: 'Query Instant Answer',
        path: '/?q={query}&format=json',
        method: 'GET',
        description: 'Execute privacy-preserving zero-click knowledge query.',
        requiredPermissions: ['NETWORK', 'READ'],
        timeoutMs: 5000,
        cacheTtlSeconds: 7200,
        isOfflineEligible: true,
      },
    ],
    authMethod: 'NONE',
    requiredPermissions: ['NETWORK', 'READ'],
    discoveredAt: new Date().toISOString(),
    intentMatchScore: 0.96,
    tags: ['search', 'web', 'research', 'privacy', 'instant answer'],
  },
  {
    candidateId: 'cand-github-rest',
    providerId: 'github-developer-api',
    providerName: 'GitHub Developer Platform',
    apiName: 'GitHub v3 REST Developer & Repository API',
    version: 'v3-2022-11-28',
    description: 'Official API for source repositories, commit history, pull requests, releases, and CI/CD status.',
    source: 'OFFICIAL_DOCS',
    sourceUrl: 'https://github.com',
    docsUrl: 'https://docs.github.com/en/rest',
    specUrl: 'https://raw.githubusercontent.com/github/rest-api-description/main/descriptions/api.github.com/api.github.com.json',
    protocol: 'REST',
    capabilities: ['DEVELOPER_BUILD', 'DATA ACCESS' as any],
    baseUrl: 'https://api.github.com',
    endpoints: [
      {
        endpointId: 'ep-gh-repos',
        name: 'Get Repository Details',
        path: '/repos/{owner}/{repo}',
        method: 'GET',
        description: 'Retrieve commit details and branch protection states.',
        requiredPermissions: ['NETWORK', 'READ'],
        timeoutMs: 7000,
        cacheTtlSeconds: 600,
        isOfflineEligible: false,
      },
    ],
    authMethod: 'BEARER_TOKEN',
    requiredPermissions: ['NETWORK', 'READ', 'WRITE'],
    discoveredAt: new Date().toISOString(),
    intentMatchScore: 0.94,
    tags: ['git', 'developer', 'code', 'repository', 'version control'],
  },
  {
    candidateId: 'cand-nasa-open',
    providerId: 'nasa-open-science',
    providerName: 'NASA Open Innovation Data',
    apiName: 'NASA Astronomy Picture & Asteroid Telemetry API',
    version: 'v1.2',
    description: 'Official NASA Earth, space science, and Near-Earth Object telemetry datasets.',
    source: 'OFFICIAL_DOCS',
    sourceUrl: 'https://api.nasa.gov',
    docsUrl: 'https://api.nasa.gov',
    protocol: 'REST',
    capabilities: ['KNOWLEDGE_RESEARCH', 'DATA ACCESS' as any],
    baseUrl: 'https://api.nasa.gov',
    endpoints: [
      {
        endpointId: 'ep-nasa-apod',
        name: 'Astronomy Picture of the Day',
        path: '/planetary/apod',
        method: 'GET',
        description: 'Fetch celestial observation data and astrophysics imagery.',
        requiredPermissions: ['NETWORK', 'READ'],
        timeoutMs: 9000,
        cacheTtlSeconds: 43200,
        isOfflineEligible: true,
      },
    ],
    authMethod: 'API_KEY',
    requiredPermissions: ['NETWORK', 'READ'],
    discoveredAt: new Date().toISOString(),
    intentMatchScore: 0.89,
    tags: ['nasa', 'space', 'astronomy', 'science', 'research'],
  },
  {
    candidateId: 'cand-huggingface-inference',
    providerId: 'huggingface-inference',
    providerName: 'Hugging Face Hub',
    apiName: 'Hugging Face Serverless Inference API',
    version: 'v1',
    description: 'Serverless machine learning inference for open-source LLMs, embeddings, and vision models.',
    source: 'OFFICIAL_DOCS',
    sourceUrl: 'https://huggingface.co',
    docsUrl: 'https://huggingface.co/docs/api-inference',
    protocol: 'REST',
    capabilities: ['AI_MODEL', 'DEVELOPER_BUILD'],
    baseUrl: 'https://api-inference.huggingface.co/models',
    endpoints: [
      {
        endpointId: 'ep-hf-infer',
        name: 'Model Inference',
        path: '/{model_id}',
        method: 'POST',
        description: 'Dispatch prompts to hosted open-weight models.',
        requiredPermissions: ['NETWORK', 'READ', 'EXECUTE'],
        timeoutMs: 30000,
        cacheTtlSeconds: 0,
        isOfflineEligible: false,
      },
    ],
    authMethod: 'BEARER_TOKEN',
    requiredPermissions: ['NETWORK', 'READ', 'EXECUTE'],
    discoveredAt: new Date().toISOString(),
    intentMatchScore: 0.97,
    tags: ['ai', 'nlp', 'llm', 'inference', 'open source'],
  },
];

export class M2UniversalApiDiscoveryService {
  private static instance: M2UniversalApiDiscoveryService;
  private customCandidates: ApiDiscoveryCandidate[] = [];

  private constructor() {}

  public static getInstance(): M2UniversalApiDiscoveryService {
    if (!M2UniversalApiDiscoveryService.instance) {
      M2UniversalApiDiscoveryService.instance = new M2UniversalApiDiscoveryService();
    }
    return M2UniversalApiDiscoveryService.instance;
  }

  /**
   * Search and discover candidate APIs based on user intent, capability, and constraints.
   * Requirement 12: Before discovery, verifies if a suitable approved API is already registered.
   */
  public async discoverCandidates(params: {
    userIntent: string;
    requiredCapability: ApiCapabilityCategory;
    authMethodPreference?: string;
    maxResults?: number;
  }): Promise<{
    existingSuitableApi: ApiRegistryEntry | null;
    candidates: ApiDiscoveryCandidate[];
    sourceCount: number;
    searchDurationMs: number;
  }> {
    const startTime = performance.now();

    // 1. Check if a suitable, active API already exists in M2ApiRegistryVault
    const registered = m2ApiRegistryVault.getApisByCapability(params.requiredCapability);
    const existing = registered.find((a) => a.isEnabled && a.healthStatus !== 'UNAVAILABLE');
    if (existing) {
      return {
        existingSuitableApi: existing,
        candidates: [],
        sourceCount: 0,
        searchDurationMs: Math.round(performance.now() - startTime),
      };
    }

    // 2. Aggregate all candidates from curated catalog + custom imports
    const allPool = [...CURATED_DISCOVERY_CATALOG, ...this.customCandidates];

    // 3. Score candidates by intent matching and capability
    const intentWords = params.userIntent.toLowerCase().split(/\s+/).filter((w) => w.length > 2);

    const scored = allPool
      .filter((candidate) => {
        // Must support the required capability
        return candidate.capabilities.includes(params.requiredCapability);
      })
      .map((candidate) => {
        let score = 0.5; // baseline capability match

        // Check keyword matches in description, name, tags
        const fullText = `${candidate.providerName} ${candidate.apiName} ${candidate.description} ${candidate.tags.join(' ')}`.toLowerCase();
        for (const word of intentWords) {
          if (fullText.includes(word)) {
            score += 0.12;
          }
        }

        // Check auth preference match
        if (params.authMethodPreference && candidate.authMethod === params.authMethodPreference) {
          score += 0.1;
        }

        return {
          ...candidate,
          intentMatchScore: Math.min(1.0, Math.round(score * 100) / 100),
        };
      })
      .sort((a, b) => b.intentMatchScore - a.intentMatchScore);

    const max = params.maxResults || 5;
    const finalCandidates = scored.slice(0, max);

    return {
      existingSuitableApi: null,
      candidates: finalCandidates,
      sourceCount: allPool.length,
      searchDurationMs: Math.round(performance.now() - startTime),
    };
  }

  /**
   * Import and parse machine-readable OpenAPI or Swagger JSON/YAML specifications
   */
  public parseAndImportOpenApiSpec(
    specJson: string | Record<string, any>,
    source: ApiDiscoverySource = 'OPENAPI_SPEC',
    provenanceUrl?: string
  ): ApiDiscoveryCandidate {
    let spec: any;
    if (typeof specJson === 'string') {
      try {
        spec = JSON.parse(specJson);
      } catch (err: any) {
        throw new Error(`Failed to parse OpenAPI JSON: ${err.message}`);
      }
    } else {
      spec = specJson;
    }

    if (!spec.info || !spec.info.title) {
      throw new Error('Invalid OpenAPI/Swagger specification: Missing "info.title".');
    }

    const title: string = spec.info.title;
    const version: string = spec.info.version || '1.0.0';
    const description: string = spec.info.description || 'Imported via OpenAPI specification';
    const providerId = `imported-${title.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

    // Extract Base URL
    let baseUrl = 'https://api.example.com';
    if (spec.servers && Array.isArray(spec.servers) && spec.servers.length > 0) {
      baseUrl = spec.servers[0].url || baseUrl;
    } else if (spec.host) {
      const scheme = (spec.schemes && spec.schemes[0]) || 'https';
      baseUrl = `${scheme}://${spec.host}${spec.basePath || ''}`;
    }

    // Determine Capabilities from Title and Paths
    const caps: ApiCapabilityCategory[] = ['DATA ACCESS' as any];
    const textCorpus = `${title} ${description}`.toLowerCase();
    if (textCorpus.includes('ai') || textCorpus.includes('model') || textCorpus.includes('llm')) caps.push('AI_MODEL');
    if (textCorpus.includes('weather') || textCorpus.includes('climate')) caps.push('WEATHER');
    if (textCorpus.includes('finance') || textCorpus.includes('stock') || textCorpus.includes('crypto')) caps.push('FINANCE_DATA');
    if (textCorpus.includes('search')) caps.push('SEARCH_ENGINE');
    if (textCorpus.includes('dev') || textCorpus.includes('repo') || textCorpus.includes('build')) caps.push('DEVELOPER_BUILD');
    if (textCorpus.includes('map') || textCorpus.includes('geo')) caps.push('MAPS_LOCATION');

    // Parse Endpoints
    const endpoints: any[] = [];
    if (spec.paths && typeof spec.paths === 'object') {
      for (const [pathKey, methodsObj] of Object.entries(spec.paths)) {
        if (typeof methodsObj === 'object' && methodsObj !== null) {
          for (const [methodKey, endpointDef] of Object.entries(methodsObj as any)) {
            const m = methodKey.toUpperCase();
            if (['GET', 'POST', 'PUT', 'DELETE', 'PATCH'].includes(m)) {
              const op = endpointDef as any;
              endpoints.push({
                endpointId: op.operationId || `ep-${endpoints.length + 1}`,
                name: op.summary || `${m} ${pathKey}`,
                path: pathKey,
                method: m,
                description: op.description || op.summary || '',
                requiredPermissions: m === 'GET' ? ['READ', 'NETWORK'] : ['WRITE', 'NETWORK'],
                timeoutMs: 10000,
                cacheTtlSeconds: m === 'GET' ? 300 : 0,
                isOfflineEligible: m === 'GET',
              });
            }
          }
        }
      }
    }

    // Determine Auth Method
    let authMethod: any = 'NONE';
    if (spec.components?.securitySchemes || spec.securityDefinitions) {
      const schemes = spec.components?.securitySchemes || spec.securityDefinitions;
      const firstKey = Object.keys(schemes)[0];
      const scheme = schemes[firstKey];
      if (scheme?.type === 'apiKey') authMethod = 'API_KEY';
      else if (scheme?.type === 'http' && scheme?.scheme === 'bearer') authMethod = 'BEARER_TOKEN';
      else if (scheme?.type === 'oauth2') authMethod = 'OAUTH2';
      else authMethod = 'API_KEY';
    }

    const candidate: ApiDiscoveryCandidate = {
      candidateId: `cand-imported-${Date.now()}`,
      providerId,
      providerName: title,
      apiName: `${title} API`,
      version,
      description,
      source,
      sourceUrl: provenanceUrl || 'User Specification',
      docsUrl: spec.externalDocs?.url || provenanceUrl,
      specUrl: provenanceUrl,
      protocol: 'REST',
      capabilities: caps,
      baseUrl,
      endpoints: endpoints.slice(0, 10), // cap preview endpoints
      authMethod,
      requiredPermissions: ['NETWORK', 'READ'],
      discoveredAt: new Date().toISOString(),
      intentMatchScore: 1.0,
      tags: ['imported', 'openapi', ...caps.map((c) => c.toLowerCase())],
      rawSpecSnippet: typeof specJson === 'string' ? specJson.substring(0, 500) : JSON.stringify(spec).substring(0, 500),
    };

    // Store in custom candidate pool
    this.customCandidates.unshift(candidate);
    return candidate;
  }

  /**
   * Add a custom API specification candidate manually
   */
  public registerCustomCandidate(candidate: ApiDiscoveryCandidate): void {
    const idx = this.customCandidates.findIndex((c) => c.providerId === candidate.providerId);
    if (idx >= 0) {
      this.customCandidates[idx] = candidate;
    } else {
      this.customCandidates.push(candidate);
    }
  }

  /**
   * Retrieve all currently discoverable candidates
   */
  public getAllDiscoverableCandidates(): ApiDiscoveryCandidate[] {
    return [...CURATED_DISCOVERY_CATALOG, ...this.customCandidates];
  }

  /**
   * Find candidate by ID
   */
  public getCandidateById(candidateId: string): ApiDiscoveryCandidate | undefined {
    return this.getAllDiscoverableCandidates().find((c) => c.candidateId === candidateId);
  }
}

export const m2UniversalApiDiscoveryService = M2UniversalApiDiscoveryService.getInstance();
