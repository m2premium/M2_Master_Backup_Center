// packages/m2-universal-child-tracking/examples/framework-agnostic-node.ts
// Zero-React Usage Example (Server/Worker/CLI/Native Service)

import {
  M2UniversalChildTrackingClient,
  MemoryStorageAdapter,
} from '../index';

export async function connectHeadlessChildService(apiUrl: string) {
  const client = new M2UniversalChildTrackingClient({
    childAppId: 'm2-wallet-guard',
    appName: 'M2 Wallet',
    packageIdentity: 'com.m2.wallet.guard',
    platform: 'Android',
    storageAdapter: new MemoryStorageAdapter(),
  });

  // Option A — Manual HTTPS URL configuration (JSON is automatically rejected)
  const cfg = client.importConfiguration({
    apiUrl,
    apiIdentifier: 'M2-FATHER-TRACKING-API',
  });
  if (!cfg.success) return cfg;

  const reg = await client.registerChildApp();
  if (!reg.success) return reg;

  return client.validateConnection();
}
