// packages/m2-universal-child-tracking/adapters/index.ts
// Portable storage & transport adapters (Browser localStorage, Node/Memory, React Native / Custom)

import { M2UctcStorageAdapter } from '../types/index';

export class MemoryStorageAdapter implements M2UctcStorageAdapter {
  private readonly store = new Map<string, string>();

  public getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)! : null;
  }

  public setItem(key: string, value: string): void {
    this.store.set(key, value);
  }

  public removeItem(key: string): void {
    this.store.delete(key);
  }

  public clear(): void {
    this.store.clear();
  }
}

export class WebStorageAdapter implements M2UctcStorageAdapter {
  private readonly fallback = new MemoryStorageAdapter();

  public getItem(key: string): string | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch {
      // Fallback safely in restricted iframe/Node environments
    }
    return this.fallback.getItem(key);
  }

  public setItem(key: string, value: string): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
        return;
      }
    } catch {
      // Fallback
    }
    this.fallback.setItem(key, value);
  }

  public removeItem(key: string): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
        return;
      }
    } catch {
      // Fallback
    }
    this.fallback.removeItem(key);
  }
}

export function createDefaultStorageAdapter(): M2UctcStorageAdapter {
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    return new WebStorageAdapter();
  }
  return new MemoryStorageAdapter();
}
