# PixelNation Media — Phase 1B

## Access and scope

Open `/account` with the existing publishing owner's PixelNation login, then Media Command Center (`/admin/media`). No separate account, paid subscription, or public navigation. Suspended and non-member accounts cannot enter. The existing blog, print and academy admin flows are unchanged. The workspace is private; it is not a publishing engine.

- Calendar: select month, channel, series, stage and text; distinguish imported Buffer entries from editorial concepts. All times are America/Chicago.
- Pipeline: idea, script, captured, edited, rights review, approved/ready, blocked. Ready requires asset and rights evidence, factual review and consent checks; material edits invalidate prior approval.
- Series: the ten Phase 1A recurring formats; Assets: references and evidence, not file hosting; Performance: manual channel results and imported RepairForge aggregate; Integrations: existing admin tools and campaign URL builder.
- A save changes the private plan only. No scheduled/published state is implied by approval. Compare the latest native Buffer calendar before manually scheduling approved content; verify the result in Buffer.

## Data and integrations

Migration `20261230223004_pixelnation_media_workspace` creates owner membership and a server-only singleton workspace. The initial membership is restricted to the sole existing blog publishing admin; if the source is ambiguous, no identity is granted. No anonymous/authenticated workspace table grants; RLS enabled, server authorization required before service-role reads/writes. The revision field protects concurrent edits; preview writes are disabled. Do not commit live data, credentials, customer identifiers, or private asset contents.

Existing connector imports provide timestamped Buffer channel/queue and RepairForge social conversion snapshots. Native Buffer and RepairForge remain the authoritative systems. They are read-only in Phase 1B: no automatic polling, publishing, schedule mutation, repair tickets or customer records. The Refresh button rereads the saved workspace; it does not request new external data. For another import, use approved connectors, validate org/channel mapping and lower/upper date bounds, deduplicate by external ID, normalize times to Central, preserve the existing plan, use a revision compare-and-swap update, and read back counts/timestamps. RepairForge uses existing campaign attribution, not a duplicated tracker. Native report access remains governed by RepairForge. No customer-level data should be imported.

## Verification gates

- Run `node --experimental-strip-types scripts/test-media-model.mjs`, `npx tsc --noEmit --incremental false`, and scoped ESLint for touched application paths.
- `scripts/test-media-browser.mjs` tests the dashboard in an ephemeral synthetic Next.js route, no credentials; the route is removed after execution. Test signed-out behavior and four screen widths; production membership is not bypassed.
- Verify production deployment commit and route, signed-out denial, owner account navigation and private read; owner checks mobile and desktop, private create/edit and refresh, no external mutations. If owner session or browser checks are unavailable, record the gate as pending rather than claiming verification.
- Phase 1C stays blocked while required live acceptance is pending. Automatic integration refresh is not implemented; confirm whether needed before expanding scope.

## Verification update — 2026-12-30

- Production owner mobile read confirmed by owner-provided screenshot of the authenticated dashboard. The shared QA browser was not signed into the owner account, so this is user-side evidence, not an independently reproduced authenticated desktop session.
- Responsive UI checked in an isolated Vercel preview with synthetic fixtures and the same dashboard component, at nominal 320, 390, 768, and 1440 px iframe widths (318, 388, 766, and 1438 px actual inner widths). Calendar, Pipeline, Series, Assets, Performance and Integrations all rendered and navigated without horizontal overflow. Mobile edit dialog opened; an existing synthetic Buffer slot produced the expected collision warning. Desktop new-concept dialog opened, accepted test input, and the unauthenticated preview save was denied. Campaign URL generated the expected YouTube Shorts UTM parameters; Buffer and RepairForge report links were verified in the DOM.
- Fresh production database readback verified the original workspace revision and imported counts unchanged, zero approved entries and zero exact plan/Buffer slot collisions. All ten named series are represented; generic unassigned proposals remain available for editorial classification. Ordinary authenticated and anonymous roles still lack workspace access. Live signed-out API returned owner-access-required, and the route redirected to login. The 18 model assertions, TypeScript check and targeted lint passed again.
- Synthetic preview branch was not merged; temporary preview share link was revoked after the checks. No production content, Buffer queues, or repair records were changed. CI run 52854210326 was queued when checked; browser checks above were independently performed in the preview.
- Remaining gate at time of preview QA: owner-authenticated production write/refresh acceptance. Resolved by the closure entry below. Native integrations remain read-only snapshots, not continuous sync.

## Phase 1B closure — 2026-12-30

Owner confirmed performing the requested no-change private save using the live mobile dashboard. Fresh production database readback confirmed the workspace advanced from revision 2 to 3 at 2026-12-30 17:23:58 Central, retaining all proposals, imported Buffer records, recurring series and RepairForge sources. Zero approved items, duplicate plan slots or exact Buffer collisions; external snapshot timestamps remained unchanged. Anonymous and ordinary authenticated workspace read/write privileges remained denied. Production Vercel deployment was READY; the last 15-minute production error/fatal log query returned no groups. No publishing or scheduling was performed. Owner write/readback acceptance passed. Phase 1B is verified for the implemented read-only-import scope; desktop responsiveness was independently verified using synthetic preview data, not an owner desktop session. The separate queued CI runner is not represented as passed. Phase 1C may begin only on owner instruction. Continuous external synchronization is a later decision, not delivered in Phase 1B.
