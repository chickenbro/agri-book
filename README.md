# Nông Ký (Agri Book) v0.2.0

Mobile-first Vietnamese agricultural SaaS **prototype**, deployable as a static PWA. No API keys or cloud database are necessary for preview.

## Run locally
`python3 -m http.server 8080 --directory public`
Vercel uses the `public` output directory.

## Implemented
- Household/tenant directory, create/edit/archive/restore, switch active workspace; search and aggregate household information.
- Separate plot, journal, task, financial, device and measurement state per tenant. v0.1 local data migrates to Ea Kao tenant; new households start empty.
- Enhanced journal with inputs, quantity/unit, operator; plots with stage, planting year, tree count and irrigation.
- IoT fleet registration, per-device manual readings, explicitly simulated telemetry, customizable threshold alerts, recent history, CSV export.
- Soil/air temperature and humidity, pH and EC; separate manually entered lab/calibrated results for Ca, Mg, S, Fe, Zn, Mn, Cu, B and Mo (mg/kg).
- LocalStorage, per-tenant JSON backup, PWA service worker.

## Security and production readiness
This is **not secure server-side multi-tenancy**. The browser demo allows all local tenant records to be viewed by a user of the same browser; there is no authentication, authorization, cross-device sync or real IoT gateway. Use sample data only. Do not deploy as a real data platform without server-side authentication, tenant authorization, tenant-scoped storage and device authentication. No sensor values are live, except values manually entered by the user. Do not infer individual nutrient concentrations or fertilizer doses from pH/EC.

## Next architecture
Tenant → Membership → Farm → Plot → Device → Sensor Reading; Farm → Journal / Task / Transaction / Lab Result.
See `docs/iot-contract.md` for proposed ingestion and boundary.

## v0.3.0 Enterprise Console & Client PWA

- Admin Console: `/#admin` (or Admin Board in the client navigation). Routes: `#admin/overview`, `#admin/tenants`, `#admin/members`, `#admin/fleet`, `#admin/audit`, `#admin/governance`.
- Tenant lifecycle and plan registry (no billing), local membership/role directory, cross-tenant device registry, local audit trail and enterprise readiness status.
- Client: `/#workspace`. PWA start URL opens the client, installability manifest with 192/512/maskable icons, offline shell, device-local data, installation guidance in client Settings.
- All previously stored v0.1/v0.2 data is retained; v0.3 adds membership and audit metadata in place. Audit events start when actions occur in v0.3; historical events are not fabricated.
- Run checks: `node tests/platform.test.cjs` and `node tests/pwa.test.cjs`.
- See `docs/enterprise-readiness.md` for the requirements before production. All admin actions in this prototype are local. Do not treat role selections as real access control.

## v0.4.0 Mobile UX
- Single compact tenant switch, outline navigation icons, smaller calendar and summary.
- Journal-first content, horizontal type chips, on-demand filter/search, date grouping and purposeful empty states.
- Faster mobile journal form, optional expanded material details, quick actions moved up on the mobile dashboard.
- Static client assets versioned for PWA updates and precached for offline access. Existing local tenant data is unchanged.

### v0.5 — IoT monitoring
Device-scoped latest observations and detail screens; actual timestamp charts (24h/7d/30d/all), provenance filters, sample statistics, configured threshold bands, filtered CSV export. Soil analysis has separate plot/sample selection and per-element information; no agronomic deficiency inference. The gateway is still not connected; simulation and manual readings are explicitly labeled. Existing tenant storage is unchanged.

### v0.6 — localization and Farm Knowledge
Vietnamese/English locale is saved per browser and applies to client and admin presentation with localized number formats; stored farm records and IDs stay unchanged. The knowledge library contains six bilingual introductory articles with references, category filters, search and full article views. Admin Knowledge provides bilingual editing, draft/publish/unpublish and delete actions. New/edited articles persist locally and are visible across farm workspaces on the same device only; the bundled articles are deployed to everyone. A real shared CMS requires authenticated backend storage and editorial permissions.

### v0.7 — Category-first knowledge library
Six bilingual categories display article counts and recent published posts. Each category has its own searchable article list and deep link; article pages show related posts in the same category. Admin can create or rename categories, manage grouped posts and remove empty categories. Existing local articles migrate without loss; one starter post on postharvest handling is added. Category and post edits remain device-local until a shared CMS is configured.
