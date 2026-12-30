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
