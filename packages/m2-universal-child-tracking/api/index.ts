// packages/m2-universal-child-tracking/api/index.ts
// Real HTTP Transport Client mapped strictly to verified M2 Master /api/m2-child-tracking/* routes.

import { M2UctcFetchFn } from '../types/index';

export interface M2UctcHttpResponse<T = any> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
}

export class M2MasterHttpTransport {
  private readonly fetchImpl: M2UctcFetchFn;

  constructor(customFetch?: M2UctcFetchFn) {
    this.fetchImpl =
      customFetch ||
      ((input: string, init?: RequestInit) => {
        if (typeof fetch !== 'function') {
          throw new Error('Global fetch API unavailable. Provide fetchFn in initializeM2Tracking().');
        }
        return fetch(input, init);
      });
  }

  public async requestJson<T = any>(
    fullUrl: string,
    options?: {
      method?: 'GET' | 'POST' | 'PUT';
      body?: unknown;
      bearerToken?: string | null;
    }
  ): Promise<M2UctcHttpResponse<T>> {
    try {
      const headers: Record<string, string> = {};
      if (options?.body !== undefined) {
        headers['Content-Type'] = 'application/json';
      }
      if (options?.bearerToken) {
        headers.Authorization = `Bearer ${options.bearerToken}`;
      }

      const res = await this.fetchImpl(fullUrl, {
        method: options?.method || 'GET',
        headers,
        body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
      });

      let parsed: any = undefined;
      try {
        parsed = await res.json();
      } catch {
        // Non-JSON error body
      }

      return {
        ok: res.ok,
        status: res.status,
        data: parsed as T,
        error: !res.ok ? parsed?.error || parsed?.message || `HTTP ${res.status}` : undefined,
      };
    } catch (err) {
      return {
        ok: false,
        status: 0,
        error: err instanceof Error ? err.message : 'Network error reaching M2 Master API.',
      };
    }
  }
}
