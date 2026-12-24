# M2-UCTC v1.0.0 Version & Migration Guide

## Contract Upgrade (`2.0.0-M2FT` -> `4.0.0-M2FT`)

- `M2-UCTC v1.0.0` targets canonical contract `4.0.0-M2FT` while retaining backward compatibility for `2.0.0-M2FT`, `4.0.0`, and `2.0.0`.
- Use `checkM2ContractCompatibility()` to inspect contract readiness and `upgradeM2ConnectorConfig()` to migrate legacy `{ apiEndpoint }` configurations into typed `M2UctcContract` manifests.
- Never paste JSON configuration blocks into URL fields; Option B (`importM2TrackingConfiguration(jsonString)`) extracts `baseUrl`, `apiIdentifier`, and `apiVersion` cleanly.
