# Crop image inspection — future API contract (v0.9)
Current frontend is mock only: local photo preview, user-selected symptom checklist and tenant-specific local report metadata. No image model, photo upload, cloud diagnosis or scientific confidence score is implemented.

Proposed backend endpoint sequence:
- POST /api/v1/tenants/{tenantId}/diagnoses: validated crop/plot/observations, user consent and image metadata. Generates ID and scoped upload request.
- POST /api/v1/tenants/{tenantId}/diagnoses/{id}/submit: confirms upload checksum and requests async inference; transactionally writes job and outbox event.
- GET /api/v1/tenants/{tenantId}/diagnoses/{id}: queued/processing/needs_review/completed/failed; response includes observation, differential candidates, evidence, uncertainty, abstention reason, recommended checks and model version. No pesticide selection from image alone.
- GET /api/v1/tenants/{tenantId}/diagnoses: authorized history, paginated.
- DELETE /api/v1/tenants/{tenantId}/diagnoses/{id}: retention policy and audit.

Object storage is private, tenant scoped; enforce file signature, size, content checks, short-lived signed URLs, metadata stripping and access control. Never send photo data through NATS; publish only scoped references and non-sensitive job/event IDs on agri.events.diagnosis.requested.v1 / completed.v1 / failed.v1; durable consumers, retries, deduplication, worker limits and outbox. PostgreSQL stores canonical status and report metadata. Redis is optional cache, not source of truth. Explicitly label simulated vs actual inference. Evaluate model performance on verified regional crops and cases, including uncertain/unknown images, before exposing confidence. No automatic chemical application.
