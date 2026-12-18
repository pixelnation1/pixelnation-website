# PixelNation private TCG storefront

## Scope and isolation
- This is an in-house PixelNation retail system. No new RepairForge code, database calls or integrations.
- TCGKingdoms supplies public reference catalog and authorized market pricing only. Private stock, purchase costs and orders remain separate in PixelNation's database.
- Square remains the in-store and online payment processor. The website must never store card PAN/CVC.
- Keep the existing Shopify link live until the new checkout, stock, shipping and refund flow passes acceptance tests.

## Phase 1 — foundations (preview only)
- Reused the TCGKingdoms CSV parser and implemented local validation + review with synthetic example.
- Read-only catalog adapter targets the existing TCGKingdoms search route; handles errors as unavailable, never as zero inventory.
- /admin/retail is preview/development only, contains no real inventory, storage, auth bypass for production, or payment functionality. Imported CSV stays in browser memory.
- Run `node --experimental-strip-types --test tests/retail/foundation.test.mjs` (Node 22.6+).
- Blocker: both existing Supabase projects report inactive. Restore request for TCGKingdoms failed with unpaid invoices. No billing changes made; resume after owner settles billing. Do not create a replacement database or overwrite existing data.

## Design approval (approved by owner)
- Preview-only /shop contains synthetic data, responsive browsing, filtering, grid/list and demo cart with capped quantities. /shop/review offers actual 1280px and 390px iframes. No checkout is active.
- Third-party reference images are temporary visual placeholders for review only; replace with verified authorized catalog image sources before launch. One accessory photo uses existing PixelNation imagery. No actual stock or prices are implied.
- Existing main site stays unchanged. The Shop Cards link targets the new storefront only on preview/development.
- Owner approved the storefront preview. Both databases remain inactive.

## Phase 2 — private inventory and exact matching
Preview implementation: /admin/retail provides session-only stock inventory, typed stock receipts, stock adjustments with reasons, manual price/cost control, explicit readiness state, sample CSV exact matching, duplicate-batch detection, and an activity log. The real scanner product IDs remain unresolved pending live catalog verification. The storage architecture and acceptance checks are in docs/retail-phase-2-storage-plan.md. No migration or live database changes have been applied.

After restoration, inspect actual schema, catalog freshness and commercial source permissions. Add owner-authorized, private retail schema, review RLS and ensure service-role secrets stay server-only. Design stock identity as catalog ID + condition + finish + language and separate sealed/accessory SKUs. Atomic import batches, duplicate safety, quantity/cost/price validation, explicit review of ambiguous rows. CSV import preview must be revalidated on server before commit. No blind auto-price publication. Define durable storage, backups, transaction ledger and audit trail. Use explicit inventory reservation/release workflows and prevent negative stock under concurrent checkout.

## Phase 3 — storefront
Public in-stock-only browse/search for singles, sealed products and accessories, pagination, card filters, exact variants and mobile cart. Catalog reference data must not falsely imply stock. Product detail requires confirmed images and current retail price. Keep navigation separate from repair intake.

## Phase 4 — Square sandbox checkout and reconciliation
Confirm account/location and permissions directly in Square, not RepairForge. Use server-side order totals and Square Web Payments SDK with payment idempotency and signed webhooks. Test declined/duplicated payment, expiry, refund and last-item concurrency; no production payment until approved. Configure tax, shipping, local pickup, order notifications, seller policies and reconciliation. Validate Square POS sync with actual SKU variation IDs before enabling it; avoid double decrement. Start manual stock adjustments if integration unavailable and partition Whatnot/eBay stock to avoid overselling.

## Phase 5 — launch and migration
Preview approval, full test order and fulfillment, rollback plan, then replace Shopify link upon explicit approval. Existing repairs/community flows must continue to work.
