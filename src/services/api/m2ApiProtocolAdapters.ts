// src/services/api/m2ApiProtocolAdapters.ts
/**
 * M2 API PROTOCOL ADAPTERS
 * Provides protocol-specific execution handlers for REST, GraphQL, WebSocket,
 * and direct in-process M2 Module microservice IPC.
 */

import {
  ApiAdapterPlugin,
  ApiEndpointDefinition,
  ApiProtocol,
  ApiRegistryEntry,
  ApiRequestPayload,
} from '../../types/m2UniversalApiEngineTypes';
import { m2KnowledgeResearchEngine } from '../m2KnowledgeResearchEngine';

/**
 * Standard REST / HTTP Protocol Adapter
 */
export class RestApiAdapter implements ApiAdapterPlugin {
  public protocol: ApiProtocol = 'REST';

  public async execute(
    entry: ApiRegistryEntry,
    endpoint: ApiEndpointDefinition,
    payload: ApiRequestPayload,
    resolvedSecret?: string | null
  ): Promise<{ httpStatus: number; rawResponse: any; latencyMs: number }> {
    const t0 = performance.now();

    // Construct URL with parameter interpolation
    let path = endpoint.path;
    const params = payload.parameters || {};

    // Replace {param} placeholders in path
    for (const [k, v] of Object.entries(params)) {
      if (path.includes(`{${k}}`)) {
        path = path.replace(`{${k}}`, encodeURIComponent(String(v)));
      }
    }

    let url = `${entry.baseUrl}${path}`;

    // Append query parameters for GET if not already in URL
    if (endpoint.method === 'GET') {
      const queryParams = new URLSearchParams();
      for (const [k, v] of Object.entries(params)) {
        if (!endpoint.path.includes(`{${k}}`)) {
          queryParams.append(k, String(v));
        }
      }
      const qs = queryParams.toString();
      if (qs) {
        url += (url.includes('?') ? '&' : '?') + qs;
      }
    }

    // Build headers
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(payload.headers || {}),
      ...(payload.options?.headers || {}),
    };

    // Inject authentication credentials based on method
    if (resolvedSecret) {
      if (entry.authMethod === 'API_KEY') {
        if (entry.providerId === 'google-gemini') {
          headers['x-goog-api-key'] = resolvedSecret;
        } else {
          headers['X-API-Key'] = resolvedSecret;
        }
      } else if (entry.authMethod === 'BEARER_TOKEN' || entry.authMethod === 'OAUTH2') {
        headers['Authorization'] = `Bearer ${resolvedSecret}`;
      } else if (entry.authMethod === 'BASIC_AUTH') {
        headers['Authorization'] = `Basic ${btoa(resolvedSecret)}`;
      }
    }

    // Execute standard Fetch or realistic simulation in container/mock environment
    let responseData: any;
    let status = 200;

    try {
      // In web browser or Node environment with real network capability:
      // If mock/local sandbox or internal domain without live remote route, safely synthesize response
      if (url.startsWith('https://storage.m2master.enterprise') || url.startsWith('https://comm.m2master.enterprise')) {
        // Internal Enterprise Cloud Mock
        responseData = {
          success: true,
          provider: entry.providerId,
          endpoint: endpoint.endpointId,
          timestamp: new Date().toISOString(),
          data: payload.body || { status: 'RECEIVED_NOMINAL' },
        };
      } else if (typeof fetch !== 'undefined') {
        const fetchOptions: RequestInit = {
          method: endpoint.method,
          headers,
        };

        if (['POST', 'PUT', 'PATCH'].includes(endpoint.method)) {
          fetchOptions.body = JSON.stringify(payload.body || params);
        }

        const res = await fetch(url, fetchOptions);
        status = res.status;
        try {
          responseData = await res.json();
        } catch {
          responseData = await res.text();
        }
      } else {
        responseData = { simulated: true, url, method: endpoint.method };
      }
    } catch (err: any) {
      // Handle network fetch errors gracefully
      status = 502;
      responseData = {
        error: true,
        message: err?.message || 'Network request failed',
        endpoint: endpoint.endpointId,
      };
    }

    const latencyMs = Math.round(performance.now() - t0);

    return {
      httpStatus: status,
      rawResponse: responseData,
      latencyMs,
    };
  }
}

/**
 * GraphQL Protocol Adapter
 */
export class GraphQLApiAdapter implements ApiAdapterPlugin {
  public protocol: ApiProtocol = 'GRAPHQL';

  public async execute(
    entry: ApiRegistryEntry,
    endpoint: ApiEndpointDefinition,
    payload: ApiRequestPayload,
    resolvedSecret?: string | null
  ): Promise<{ httpStatus: number; rawResponse: any; latencyMs: number }> {
    const t0 = performance.now();

    const graphqlPayload = {
      query: payload.body?.query || payload.parameters?.query,
      variables: payload.body?.variables || payload.parameters?.variables || {},
    };

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(payload.headers || {}),
    };

    if (resolvedSecret) {
      headers['Authorization'] = `Bearer ${resolvedSecret}`;
    }

    let status = 200;
    let rawResponse: any;

    try {
      if (typeof fetch !== 'undefined') {
        const res = await fetch(`${entry.baseUrl}${endpoint.path}`, {
          method: 'POST',
          headers,
          body: JSON.stringify(graphqlPayload),
        });
        status = res.status;
        rawResponse = await res.json();
      } else {
        rawResponse = { data: { simulatedGql: true } };
      }
    } catch (err: any) {
      status = 502;
      rawResponse = { errors: [{ message: err?.message || 'GraphQL fetch failed' }] };
    }

    return {
      httpStatus: status,
      rawResponse,
      latencyMs: Math.round(performance.now() - t0),
    };
  }
}

/**
 * WebSocket Protocol Adapter
 */
export class WebSocketApiAdapter implements ApiAdapterPlugin {
  public protocol: ApiProtocol = 'WEBSOCKET';

  public async execute(
    entry: ApiRegistryEntry,
    endpoint: ApiEndpointDefinition,
    payload: ApiRequestPayload
  ): Promise<{ httpStatus: number; rawResponse: any; latencyMs: number }> {
    const t0 = performance.now();

    // Emulate frame transmission over secure WS socket
    const frame = {
      streamId: `WS-STREAM-${Date.now()}`,
      action: payload.action,
      payload: payload.body || payload.parameters,
      status: 'FRAME_ACKNOWLEDGED',
      timestamp: new Date().toISOString(),
    };

    return {
      httpStatus: 101, // Switching Protocols
      rawResponse: frame,
      latencyMs: Math.round(performance.now() - t0),
    };
  }
}

/**
 * Direct Inter-Module IPC Adapter
 * Routes directly to existing M2 microservices without network hops
 */
export class M2ModuleApiAdapter implements ApiAdapterPlugin {
  public protocol: ApiProtocol = 'ADAPTER';

  public async execute(
    entry: ApiRegistryEntry,
    endpoint: ApiEndpointDefinition,
    payload: ApiRequestPayload
  ): Promise<{ httpStatus: number; rawResponse: any; latencyMs: number }> {
    const t0 = performance.now();
    let resultData: any;

    switch (payload.action.toUpperCase()) {
      case 'RESEARCH':
      case 'KNOWLEDGE_SEARCH': {
        const query = payload.parameters?.query || payload.body?.query || 'System architecture';
        resultData = await m2KnowledgeResearchEngine.searchKnowledge({ query });
        break;
      }
      case 'DEEP_RESEARCH': {
        const query = payload.parameters?.query || payload.body?.query || 'System audit';
        resultData = await m2KnowledgeResearchEngine.performDeepResearch(query);
        break;
      }
      case 'MARKET_QUOTE':
      case 'MARKET_STATS':
      case 'MEDIA_QUEUE':
      case 'MEDIA_STATE':
      case 'SECURITY_STATUS':
      case 'SECURITY_TELEMETRY': {
        throw new Error(
          `Action '${payload.action}' belonged to a standalone module removed in M2-PARENT-ARCHITECTURE-028.`
        );
      }
      default: {
        resultData = {
          dispatchedTo: payload.action,
          caller: payload.caller.callerModuleId,
          processed: true,
          timestamp: new Date().toISOString(),
          input: payload.parameters || payload.body,
        };
      }
    }

    return {
      httpStatus: 200,
      rawResponse: resultData,
      latencyMs: Math.round(performance.now() - t0),
    };
  }
}

/**
 * Pluggable Adapter Registry
 */
export class M2ApiAdapterRegistry {
  private static instance: M2ApiAdapterRegistry;
  private adapters: Map<ApiProtocol, ApiAdapterPlugin> = new Map();

  private constructor() {
    this.registerAdapter(new RestApiAdapter());
    this.registerAdapter(new GraphQLApiAdapter());
    this.registerAdapter(new WebSocketApiAdapter());
    this.registerAdapter(new M2ModuleApiAdapter());
  }

  public static getInstance(): M2ApiAdapterRegistry {
    if (!M2ApiAdapterRegistry.instance) {
      M2ApiAdapterRegistry.instance = new M2ApiAdapterRegistry();
    }
    return M2ApiAdapterRegistry.instance;
  }

  public registerAdapter(adapter: ApiAdapterPlugin): void {
    this.adapters.set(adapter.protocol, adapter);
  }

  public getAdapter(protocol: ApiProtocol): ApiAdapterPlugin {
    const adapter = this.adapters.get(protocol);
    if (!adapter) {
      // Fall back to REST adapter
      return this.adapters.get('REST')!;
    }
    return adapter;
  }
}

export const m2ApiAdapterRegistry = M2ApiAdapterRegistry.getInstance();
