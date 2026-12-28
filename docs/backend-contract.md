# Agri-Book Backend Handoff v0.8 — contract-first
Status: proposed contract, frontend is a browser-local mock. No API, auth, broker, or database is implemented in this release. Client and Admin are two independent Next.js deployments; never infer secure isolation from their local mock behavior.

## Boundaries
- Client (agri-book): tenant-scoped farm, plots, journal, tasks, finance, IoT, published knowledge. PWA offline outbox is future work.
- Admin (agri-book-admin): tenant lifecycle, membership, fleet metadata, audit, knowledge CMS, governance. Platform role is not equivalent to access to tenant records.
- Go API: modular monolith initially, packages identity, tenancy, farms, journal, finance, telemetry, knowledge, audit, outbox. REST JSON v1; OIDC integration, request validation, explicit role checks.
- PostgreSQL is source of truth. Shared schema with tenant_id and composite tenant foreign keys; enforce server-resolved membership and RLS where appropriate, transaction-local tenant scope, no BYPASSRLS for service role.
- Redis: bounded TTL cache, rate limiting, optional short-lived coordination; never authoritative for journal, tenant membership, finance or device readings. Tenant+version in cache keys; invalidate after commit.
- NATS JetStream: durable stream AGRI_EVENTS on subject agri.events.>, explicit publisher acknowledgment, durable consumers with explicit acknowledgment only after durable processing, retry/backoff and a failure-handling stream, idempotent consumers. Transactional outbox PostgreSQL → JetStream. Do not dual-write DB+broker directly. MQTT remains the device connectivity protocol, not the internal event backbone.
- Object storage is a later dependency for photos; API issues scoped upload/download tokens.

## API conventions
Prefix /api/v1. IDs UUID (mock IDs are legacy strings, mapping required at import); UTC ISO 8601 timestamps, date-only local agronomy dates, decimal quantities with explicit unit, VND integer units. Pagination cursor and limit; response envelope {data, meta:{next_cursor}}; errors {error:{code,message,request_id,details}}. GET no mutation. POST commands support Idempotency-Key; updates use version/If-Match; server resolves caller, tenant, timestamps and authorization. Use 401/403/404/409/422/429 consistently; avoid cross-tenant resource enumeration.

## Proposed endpoints by principal
| Method | Route | Notes |
|---|---|---|
| GET | /me | verified user, roles, allowed tenants |
| GET | /tenants | membership-scoped list |
| GET/PATCH | /tenants/{tenantId} | scoped tenant profile |
| GET/POST | /tenants/{tenantId}/farms | scoped farms |
| GET/POST | /tenants/{tenantId}/plots | crop, stage, cultivar, area |
| GET/PATCH/DELETE | /tenants/{tenantId}/plots/{id} | deletion blocked for references |
| GET/POST | /tenants/{tenantId}/journal | filter by plot/date/type; cursor |
| GET/PATCH/DELETE | /tenants/{tenantId}/journal/{id} | version gate, soft-delete/audit |
| GET/POST | /tenants/{tenantId}/tasks | ordered tasks |
| PATCH | /tenants/{tenantId}/tasks/{id} | state transition |
| GET/POST | /tenants/{tenantId}/transactions | explicit credit/debit, VND, unit |
| GET | /tenants/{tenantId}/finance/summary | derived from transactions |
| GET/POST | /tenants/{tenantId}/devices | device identity and configured thresholds |
| GET/PATCH/DELETE | /tenants/{tenantId}/devices/{id} | lifecycle, not credential exposure |
| GET/POST | /tenants/{tenantId}/devices/{id}/readings | manual readings only for user; query time range + source |
| POST | /device-ingest/readings | separate device auth, server binds device to tenant; dedupe |
| GET/POST | /tenants/{tenantId}/lab-results | sample metadata, method, units |
| GET | /knowledge/categories | public published read model |
| GET | /knowledge/articles | published only; category/search |
| GET | /knowledge/articles/{id} | published article |
| GET/POST | /admin/tenants | platform permission |
| PATCH | /admin/tenants/{id} | lifecycle with owner checks |
| GET/POST | /admin/tenants/{id}/members | membership scope |
| PATCH | /admin/tenants/{id}/members/{memberId} | prevent last-owner loss |
| GET | /admin/fleet | metadata only, filtered by authorization |
| GET | /admin/audit | append-only events with cursor |
| GET/POST | /admin/knowledge/categories | category governance |
| PATCH/DELETE | /admin/knowledge/categories/{id} | delete only empty |
| GET/POST | /admin/knowledge/articles | draft + published authoring |
| PATCH/DELETE | /admin/knowledge/articles/{id} | version gate |
| POST | /admin/knowledge/articles/{id}/publish | published-state transition |
| POST | /admin/knowledge/articles/{id}/unpublish | transition back to draft |

## Data model
users, tenants, memberships (unique tenant,user), farms (tenant_id), plots (tenant_id,farm_id), crop_cycles, journal_entries, tasks, transactions, devices, sensor_readings (partition by observed_at), lab_results, knowledge_categories, knowledge_articles, article_translations (locale,title,summary,body), audit_events, outbox_events, processed_events.
Use NUMERIC for quantities, bigint for VND, timestamptz for instants, date for farm dates. Device reading provenance manual/device/simulation; simulation never enters production telemetry. Use unique device_id+source_event_id to dedupe, version columns for concurrency. Never rely on client-provided tenant identifiers for authorization.

## Event envelope
{event_id, event_type, version, occurred_at, tenant_id, actor_id, aggregate_type, aggregate_id, correlation_id, payload}
Routing keys: tenant.created.v1, membership.changed.v1, journal.recorded.v1, device.reading.accepted.v1, knowledge.published.v1, audit.recorded.v1.
Outbox insert in same database transaction as aggregate change. Relay locks pending rows with SKIP LOCKED, publishes with JetStream acknowledgment then marks sent; duplicates possible after failure. Consumer inbox unique (consumer,event_id). Do not transport credentials or full sensitive farm data unless required; use references.

## Backend implementation order
1. OpenAPI review, contract fixtures, Go module, local Docker Compose Postgres/Redis/NATS JetStream; health and readiness.
2. Identity/access control, tenant isolation, migrations, audit and test fixtures.
3. Farm/journal/task/finance APIs, validation and pagination.
4. Device auth, telemetry ingestion, outbox and consumer reliability.
5. Knowledge CMS, published read projection and cache invalidation; Admin vs Client authorization.
6. Replace synchronous local mock persistence with typed async client (loading/error/retry); preserve UI; import old data through explicit mapping workflow, no demo sync by accident.
7. Offline outbox only after API idempotency/conflict policies verified.
8. OTel traces, metrics and logs; integration tests using DB and broker, cross-tenant negative tests, retry and crash/replay tests.

## Handoff acceptance
Both UI apps build independently. Backend is NOT done until API contract conformance and multi-tenant authorization tests pass, end-to-end Admin publish→Client read works, device replay is idempotent, and data migration/rollback is reviewed.
