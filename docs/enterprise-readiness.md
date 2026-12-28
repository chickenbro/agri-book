# Nông Ký enterprise architecture baseline

## Product boundaries

- Platform control plane: tenant lifecycle and plan metadata, audited membership operations, device registry metadata; no unconditional access to tenant agronomic/financial records.
- Tenant data plane: workspace-scoped farms, plots, crop cycles, activities, tasks, transactions, devices, telemetry and lab results. Tile dashboards receive authorized, filtered aggregates rather than full cross-tenant data.
- Client PWA: local outbox, per-user/per-tenant encryption and cache lifetime, conflict policy, eventual sync when authenticated. The v0.3 prototype uses localStorage; no sync or server authorization exists.
- Device plane: authenticated MQTT broker and ingestion service, device identity, calibration metadata, quality control and per-tenant limits.

## Production controls (not yet deployed)

| Area | Implementation / acceptance |
| --- | --- |
| Identity | OIDC provider; MFA for platform administrators; short sessions, access-token validation; explicit account and tenant membership. |
| Authorization | Platform admin, tenant owner, manager, worker, viewer; deny by default; explicit role-to-action map; check on every API route; no role authority from browser state. |
| Tenant isolation | Server resolves tenant from verified membership. PostgreSQL FORCE ROW LEVEL SECURITY where appropriate, composite tenant-scoped FKs, service DB account not owner / no BYPASSRLS. Tenant context transaction-local, reset on connection reuse. Test wrong-tenant IDs, list/export/search, caches and signed object URLs. |
| Storage | Postgres for relational data, object storage for images, time partitioning for telemetry; scoped keys and lifecycle/retention. |
| IoT | Device provisioning and per-device credentials, MQTT TLS/ACL, idempotency, rate limit, validation, timestamps, sensor accuracy and calibration. |
| Audit | Server actor identity, request ID, action, tenant, target, outcome and timestamp. Append-only retention storage, access controls and export record; redact sensitive values. |
| Reliability | Contract SLO, latency/error dashboards, OpenTelemetry, alerting, queue backpressure and retry/DLQ; load tests with skewed tenants. |
| DR | Automated backups, PITR, restore drills, documented RTO/RPO after stakeholder agreement. |
| Security | SAST, dependency scan, secret scan, infrastructure policy, threat model, security tests including IDOR. |
| Delivery | Protected main, CI build/test, preview review, production release approval, versioned migration, rollback compatibility. |

## Proposed next milestone

1. Create API authentication and tenant membership with a real authorized DB and environment.
2. Implement tenant-scoped CRUD, RLS and negative cross-tenant integration tests. Remove local Admin role bypass; admin routes require server permission.
3. Migrate client data via an explicit import workflow; PWA secure offline sync with per-user caches and logout cleanup.
4. Implement actual MQTT gateway; provision one test device at Ea Kao, compare telemetry with reference measurements.
5. Establish monitoring, security, backup, restore and deployment gates before onboarding other households.

No production data, paid billing, real user invitations, or device credentials should be entered into the static v0.3 prototype. The demo cannot protect data from other people with access to the same browser.
