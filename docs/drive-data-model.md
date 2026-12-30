# Drive mock domain model — v0.11.0
## Analysis before generating data
The existing client stores one multi-tenant localStorage envelope containing profile, plots, entries, tasks, devices, readings and nutrient samples. Finance is derived from journal entries (amount + direction). Diagnosis report metadata and notification read-state are separately tenant-scoped. Admin has local members, plans, audit and fleet projections. Do not replace user-created local records or represent these local stores as synchronized.
Drive is the source of truth for synthetic archives, not an authenticated CRUD database. Data for the shared demo tenant is separated from local edits and real farm data.

| Domain | Grain / key | Relationship and ownership | Update |
|---|---|---|---|
| tenant / farm | tenantId | synthetic demo tenant (not a real user's identity) | stable |
| plots | tenantId + plotId | 2 demo plots, total 1.5ha | stable |
| members | tenantId + memberId | synthetic roles, no real email or auth | stable |
| device / telemetry | deviceId, timestamp | existing 4 devices, 96 slots/day, 384 readings | daily archive; 15min visibility |
| tasks | tenantId + taskId | plot FK; createdAt/dueAt/doneAt; optionally linked journal event | daily |
| journal | tenantId + entryId | plot FK; time, activity, notes, optional signed integer cost/revenue VND | daily |
| finance | journal entryId | derived, signed integer VND; income/expense never independently randomized | daily, elapsed records |
| nutrient observation | sampleId | plot FK, pH and EC, illustrative sample not prescription | periodic |
| crop inspection | reportId | plot FK and journal FK if available; symptom, review status, no real diagnosis or photo | occasional |
| notifications / audit | source event ID | derived from telemetry and domain events; read-state stays local | daily |
| knowledge / preferences / AI | existing app | reference content, private note/chat/preferences remain local; do not duplicate or send to public projection | separate |

Existing daily telemetry file is immutable. Add operations-YYYY-MM-DD.json with explicit records and FKs, and a compact daily_operations snapshot. Stable deterministic IDs ensure idempotent generation. Same date/scenario/irrigation event as telemetry. Archive full planned day; API filters elapsed journal, sample, inspection, and completion times; tasks can be visible before due. Future data never shown as completed. Both apps display per-module read-only synthetic records separate from local CRUD; no simulation panel on home/overview. No Drive credentials in frontend. Public projection only synthetic data, no user records, filenames/Drive IDs, real identities, photos, secrets, device commands. Monthly figures and historical views remain local; cloud panel explicitly daily, not monthly. Private archive can be migrated to future Go/Postgres backend.
