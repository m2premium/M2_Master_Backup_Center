# M2 Universal Child Tracking Connector (M2-UCTC v1.0.0)

`M2-UCTC` is the official, portable, framework-independent TypeScript client SDK for connecting authorized M2 Child Apps (**M2 Schools**, **M2 Hotels**, **M2 Intelligence AI**, **M2 Wallet**, **M2 Browser**, and future apps) to the centralized **M2 Master Father Tracking Authority**.

## Architecture Principle

- **M2 Master** is the single Father Tracking API Authority.
- **Child Apps** install `M2-UCTC` strictly as a lightweight client connector with zero permanent master secrets and independent per-app credentials, identity, consent, and offline telemetry buffers.

## 7-Step Installation Flow

1. **Import** `M2-UCTC` (`@m2-master/universal-child-tracking-connector`).
2. **Initialize** with `initializeM2Tracking({ childAppId, appName, packageIdentity })` (automatically blocks duplicate installation).
3. **Configure** via `importM2TrackingConfiguration()` using **Option A** (HTTPS API URL) or **Option B** (M2 Master generated JSON configuration). JSON pasted into URL inputs is strictly rejected.
4. **Register** your Child App identity via `registerChildApp()`.
5. **Validate & Connect** via `connectToM2Master()` (`GET /health` + `POST /connection/validate`). Tracking remains `INACTIVE` upon connection.
6. **Consent & Permissions** via `requestTrackingPermission()` (enforces explicit guardian consent + OS `granted` location permission; never bypassed).
7. **Start & Sync** via `startAuthorizedTracking()` and `synchronizeTrackingData()` (supports tenant-isolated offline buffering and automatic purge on revocation).

## Optional React Bindings

React is optional (`peerDependenciesMeta.react.optional = true`).
- Framework-independent core: `import { initializeM2Tracking } from '@m2-master/universal-child-tracking-connector';`
- React hook: `import { useM2ChildTracking } from '@m2-master/universal-child-tracking-connector/react';`
- UI component: `import { M2ConnectorWidget } from '@m2-master/universal-child-tracking-connector/components';`
