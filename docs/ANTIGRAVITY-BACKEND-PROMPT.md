# Antigravity — Agri-Book Go Backend build brief

You are the backend implementation agent. Read backend-contract.md and the two independently deployable Next.js mock repositories before writing code. Do not rewrite their visual design or replace working mock screens. Implement a new Go repository with PostgreSQL, Redis and NATS JetStream; retain MQTT for IoT connectivity. Do not put secrets in source. Start with architecture decisions, a reviewed OpenAPI contract and docker-compose local dependencies.

Use the backend-contract.md implementation order. For every phase: state assumptions; update contract and migration; implement; run automated integration and negative security tests; provide evidence and known limitations. Backend governance must enforce tenant membership and roles, never trust browser state. Redis is derived, NATS JetStream provides reliable async delivery using transactional outbox and consumer idempotence. PostgreSQL remains source of truth. Keep frontend mock mode until matching endpoints and end-to-end verification are ready.

Deliver: Go modules, OpenAPI 3.1, migrations, seed fixtures (clearly demo), compose stack, Makefile, API integration tests, tenant isolation tests, CI, telemetry, deployment plan, adapter migration plan, and rollback instructions. Ask before production infrastructure or third-party services.
