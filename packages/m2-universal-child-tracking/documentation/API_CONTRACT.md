# M2 Master Canonical Tracking API Contract (`4.0.0-M2FT`)

Compatible API versions: `4.0.0-M2FT`, `2.0.0-M2FT`, `4.0.0`, `2.0.0`.

## Verified M2 Master HTTP Endpoints (`/api/m2-child-tracking`)

| Method | Path | Purpose | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Operational health, TLS policy & live metrics | Public Discovery |
| `GET` | `/config` | Active endpoint URL discovery (zero secrets) | Public Discovery |
| `POST` | `/api/generate` | Generate copyable JSON config & Option A URL | Public Discovery |
| `POST` | `/connection/validate` | Verify URL, identifier, version, app status & Bearer token | Optional / Bearer |
| `POST` | `/apps/register` | Mint unique `appRegistrationId` & scoped ephemeral tokens | Public Discovery |
| `POST` | `/auth/authenticate` | Verify short-lived Child App Bearer access token | Child App Bearer |
| `POST` | `/tokens/refresh` | Rotate short-lived access & refresh tokens | Refresh Token |
| `POST` | `/apps/:appId/disconnect` | Disconnect active app session cleanly | Child App |
| `POST` | `/guardians/authorize` | Guardian MFA + family/child ownership + consent | Guardian Scope |
| `POST` | `/devices/enroll` | Pair authorized device & mint per-device token | Child App Bearer |
| `PUT` | `/permissions` | Persist Foreground/Background GPS & OS permission state | Guardian Scope |
| `POST` | `/apps/:appId/authorize-tracking` | Activate tracking session when all 6 security gates pass | Guardian Scope |
| `POST` | `/apps/:appId/stop-tracking` | Pause active tracking without destroying app identity | Child App / Admin |
| `POST` | `/tracking/location` | Ingest GPS telemetry (enforces consent, OS grant & family isolation) | Child App Bearer |
| `GET` | `/devices/:deviceId/status` | Retrieve device online/health status | Guardian / Bearer |
| `POST` | `/guardians/revoke` | Immediately revoke guardian & tracking authorization | Guardian Scope |
