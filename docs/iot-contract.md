# Proposed production IoT and tenant boundary

The demo stores logical tenant objects locally. The intended architecture is a separately secured ingestion and application API.

- Devices: ESP32 or gateway with calibrated sensors for volumetric soil moisture, soil and air temperature, relative humidity, soil pH and EC. Each device has an immutable device ID and tenant/plot registration. Soil probe outputs require calibration for soil texture and measurement method. A generic NPK/EC probe does not directly quantify each macro/micronutrient without validation.
- Provisioning: application authenticates owner or manager; register device with one-time provisioning code. Server binds device certificate/credential to tenant and device. MQTT over TLS; no shared credentials across tenants.
- Topic (example): `farm/{tenantId}/devices/{deviceId}/telemetry`. Broker authorization maps credential to exact topic; ingestion validates identity from broker, never trusts tenantId from caller.
- QoS 1 with idempotency key `deviceId + bootId + sequence`; track observedAt and receivedAt; tolerate duplicate/out-of-order deliveries; store records with units, calibration metadata, and quality flags.
- PostgreSQL: tenant_id on every domain entity, composite tenant-scoped keys/references, row-level security enforced for app service, tests against cross-tenant reads/writes. Sensor time-series partitioned by timestamp; device ownership validated for ingestion. Dashboard uses explicit tenant context authorized from authenticated membership, not client-provided role.
- API roles: platform admin (tenant lifecycle only), tenant owner, tenant manager, worker, viewer; audit membership/tenant changes. Require authentication, RBAC and server tenant isolation for all protected routes.
- Nutrient measurements: store analyte, value, unit, method, extraction procedure, sampling timestamp/location, lab/calibration reference, detection limit. Do not conflate extracted available nutrient with total nutrient or derive an individual analyte from EC.
- Proposed ingest envelope (illustrative; no live endpoint):
```json
{
  "deviceId":"uuid", "bootId":"uuid", "sequence":1,
  "observedAt":"2026-12-28T00:00:00Z",
  "readings":[{"metric":"soil_moisture","value":42,"unit":"percent_vwc","calibrationId":"soil-probe-v1","quality":"valid"}]
}
```
- Alert rules are configurable per tenant/device and never represent an agronomic recommendation without field-specific evaluation.
