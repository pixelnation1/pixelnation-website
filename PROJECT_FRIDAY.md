# pixelnation-website handoff

Use this file to resume work on `main`. Check the live branch before acting. A commit alone does not establish completion, test success or deployment.

## Phase notes

### Local SEO 1B · Production verification
bc2a468 READY. Live Chromium 390 and 1440 passed 16 routes each including seven guide CTAs, metadata, prices to intake, estimate links and course schedule. Early menu attempts timed out during load/offer. After load, Community to local store passed 320/390/1440. Checked 22 legacy destinations and 214 sitemap entries by count with restored URLs present. No submissions or charges. Review Search Console when new data arrives.

### Local SEO 1B · Cards and repairs
Restored seven guides, mapped retired routes, linked local play and catalog, updated service metadata and reused live pricing. 22 source transpile checks passed. Deployment unverified pending production checks of routes, sitemap, mobile and desktop. No search ranking claims.

### Gaming 1A · Verified
1e79336 READY on www.pixelnation.co. Chromium at 390/1440 passed Community navigation, calendar jump, Pokémon catalog, local intake, PS5 HDMI search ($149.99) and tracker link. Sell jump and start repair also tested at 320/768/1280. Sitemap, shop categories, Collector Hub, mail-in and sampled legacy redirects passed HTTP checks. No submissions or payments. Next add specific event times and fees when confirmed.

### Gaming 1A · Routing
Production 2de1f42 compiled but /gaming returned a legacy 308 to home. Restore the exact page and point relevant legacy links to play, sell and catalog destinations. Redeploy and repeat device tests.

### Gaming 1A · Local play
Added /gaming, navigation, homepage and shop links and sitemap entry. Kept repair paths and checkout intact. Used recurring events, excluded unconfirmed draft times and fees. Six TS/TSX transpile checks passed. Deployment unverified pending production build and desktop/mobile checks. Next verify links and repair entry points.

### PixelNationTCG 1B · Sandbox only
No live charge authorized. Added isolated Square Sandbox API test using the storefront payment validator, tracked disposable item, 2-to-1 inventory assertion, full refund and cleanup. ESLint, offline fixture, simulated failure cleanup and missing-token rejection passed. Real Sandbox execution pending TCG_SQUARE_SANDBOX_TOKEN and manual run. Hosted checkout and authenticated production editor remain separate checks. No production code, SMTP or 1C changes.

### PixelNationTCG 1B · verification follow-up
Vercel production ce74d52 ready. Signed-out editor redirected to login with return path, product showed $6.99 and 146 units on 375 and 1440. No active orders. Database permissions deny anonymous order reads and direct authenticated edits. Production synthetic order test blocked by review. Isolated tests only for private dashboard and payment events. Pending editor login and authorized Square transaction, deduction and refund. No SMTP or 1C work.

### PixelNationTCG 1B · dashboard testing
Fixed mobile form overflow. Isolated Next build with simulated editor and services passed at 375 and 1440 for mapping, signed payment reconciliation logic, ready, collected and receipt states. Simulated SDK webhook checks covered signature failure, approval, payment, replay, supplied stock changes and refund states. Scoped ESLint and TypeScript passed. Production deployment pending. Next verify authenticated production editor and Square payment, deduction and refund with authorized access. SMTP deferred.

### PixelNationTCG 1B · production verification
76ea8fe live. Six verified Star Trek offers, 13 request listings. Chromium at 375 and 1440 verified images, filters, mixed carts, hosted Square $7.58 and $43.39 totals and unpaid cancellation. First mobile click timed out before POST. Retried after page load and reran both flows successfully. All four storefront test links closed and holds cleared. Rejected altered prices, excess quantities and a second last-unit hold in a rolled-back DB test. Twelve simulated payment and quote checks passed. Next verify authenticated admin and customer flows, actual settlement, stock deduction and refund with an authorized transaction before 1C. SMTP deferred.

### PixelNationTCG 1B · Square pickup
5bfb837 verified 828 variations in Emporia, one real unpaid checkout total $7.58 with $0.59 tax canceled. Added pickup UI, editor mapping, customer history, private order workflow, refund handling and scheduled cleanup. Six Star Trek listings staged privately. TypeScript and scoped lint passed. Live device tests pending. No real payment or SMTP work.

### PixelNationTCG 1B · order service
Production 0611a1b exposed invalid shared location. TCG now resolves a unique active Emporia KS USD location independently. Deployed schema for customer association. Added server quote validation, hosted payment links and reconciliation. Scoped lint and tsc passed. Live no-charge checkout probe pending.

### PixelNationTCG 1B · inventory validation
Production 413a898 reached Square catalog but inventory returned 404. Added separate location and inventory checks, safe offers and atomic stock holds. Deployment pending.

### PixelNationTCG 1B · Square discovery
Added private catalog/stock scan and per-variant link storage. No auto-mapping. TypeScript and scoped lint passed. Deployment and live inventory audit pending. SMTP unchanged.

### PixelNationTCG 1A follow-up · product photos and request cart
Replaced fallback art using 20 TCGplayer catalog photos, credits in docs/tcg-images.md. Added variant picker and guest request cart using existing General Question flow. No charges, holds or SMTP changes. TypeScript and scoped lint passed. Production 6dfa993. All 20 source files matched live. Chromium at 375 and 1440 loaded all 13 tiles, selected Animated Army, retained cart on reload, updated quantities, removed an item and passed simulated submission. No live inquiry sent. Editor login still unverified.

### PixelNationTCG 1A · email capacity
Confirmed provider hourly quota. Explain 429 and offer alternate host session check for TCG. Typecheck, changed lint, simulated quota and callback tests passed. Production 8e2ccc8 ready. Chromium 375 and 1440 tested both alternate host links using simulated quota responses. Live auth save still pending. Configure dedicated auth email before onboarding.

### PixelNationTCG 1A · email return fix
Use exact same-host callback with short-lived HttpOnly destination cookie. Recover pending PKCE on homepage and preserve next on retry. Added restricted Account shortcut. TypeScript, changed-file ESLint and mocked callback tests on both hosts passed. Production 749f24c ready. Chromium 375px apex and 1440px www passed login destination, missing callback retry and mocked submission shortcut. Real email exchange remains unverified. Draft commander-mana-base was inserted directly, hidden from public, verify an authenticated edit increments v1 before 1B.

### PixelNationTCG 1A · production verification
10368667 production. All 22 TCG children and five related pages HTTP 200. Chromium at 375 and 1440 passed search, game menu, item email target, filters, clear, promo, name sort, preorders, accessory photos, unauthenticated editor redirect and home to local repair. Editor denial, draft insert, publish, version conflict and invalid price passed with mocks. Signed-in production save still pending. Scoped lint and TS passed. Extended lint flags two existing Header visit anchors. No inventory claims or payments. Hold 1B.

### PixelNationTCG 1A · 2026-12-31
Added inquiry storefront, shared Square helpers, game/category pages, promoted requests and restricted editor. TypeScript and scoped ESLint passed. Applied tcg_store migration, verified 13 published requests and one editor, anon read and member update denied. No verified stock. TCGKingdoms Supabase inactive. Production 2a8cd24 served the landing page at both sizes but an old redirect intercepted child routes. Removing it and mobile repair shortcuts on TCG. Retest pending.

### 2026-12-31 • Pixel pricing 1 · production verification
- Production website 506f1dcb4df814b4a36348e8576f98205c0aa689, RF cf94ebcbdebb5612671d87f65bcc0a4512585e33. Private revision 1 persisted and all 315 values matched on two reads. Tawk static iPhone list replaced by live lookup instructions. Preview returned specific iPhone 16 Pro and PS5 links.
- On 375 and 1440 px Chromium, live guide, finder, card and Soft OLED handoff passed. Confirmed chat remains clickable beyond the discount timer. Simulated rate change updated finder and card at both sizes and simulated outage offered a quote. No price edited in production. Live widget received a synthetic visitor callback only. No physical phone or customer conversation tested.
- Publish future listed phone and console changes under RepairForge /repairs/price-calculator#pixel-prices. The widget shows prices through the site. Tawk AI text links out and does not ingest prices automatically. Verify the next intentional edit against /chat/prices and intake.

### 2026-12-31 • Pixel pricing 1 · chat visibility
- Storefront 0e4f9ef9e5bf950c281a0a32566efbef02008e44 deployed. Live iPhone 16 Pro guide, lookup and OLED selection passed at 375 and 1440 px. Synthetic Tawk visitor callbacks rendered the live price card on both sizes. On the homepage the timed discount dialog could block chat. Suppress it during chat and preserve any typed values. Retest after deployment.

### 2026-12-31 • Pixel pricing 1 · consumers
- Verified production feed revision 0 matches all 315 prices imported into RepairForge. Switched phone and console price finder, guide rows, intake and mail selection to live cents. Superseded PS5 copy points to the live form. The chat message callback matches supported exact models locally and fetches rates without transmitting messages. /chat/prices supports validated model slugs. Outages show quote requests. No new subscription.
- RF publish race, validation, model isolation and storage errors simulated. Selector, mail and price tests passed. Pending live web and Tawk verification. No production price edits.

### 2026-12-31 • Pixel pricing 1 · catalog verification
- Added a read-only public repair estimate endpoint backed by the signed RepairForge bridge. Verify production response against all 315 prices before switching consumers. No changes to the visible catalog in this release.

### 2026-12-31 • Chat 2C production checks
- Production 4e7102a5961374071618387265a6257cc876a27e deployed, included on subsequent main. HQX Command v33 excludes status visits from the conversion denominator. Two QA status opens confirmed in D1. Four existing HQX summary tests and synthetic dedupe passed. HQX Jarvis pixel_report action deployed. Desktop Jarvis client not exercised.
- TypeScript, changed-file ESLint and selector tests passed. Production Chromium at 375 and 1440 px checked PS5, status, workshops, shop guide and question pages. Opt-out suppressed tracking. Form submission and outcome events simulated. No new real quote or matching ticket test, no physical handset. No confirmed revenue attribution.
- Pixel instructions updated and verified in Tawk preview for unlisted event fee. Website automatic crawl requires upgrade, so guide reads current site sources and the daily Chat Brief flags changes for review starting Jan 1 at 08:15 Central. No verified event calendar feed. Review first brief and reconcile first organic acceptance with HQX and RepairForge. No additional test submissions without authorization.

### 2026-12-31 • Chat 2C
- HQX v32 now exposes /pixel, authenticated /api/pixel-report and Jarvis pixel_report. Added category-only tracking for Pixel routes, HQX acceptances, workshop signups and signed RepairForge acknowledgments. Session links are hints, never proof of a paid sale. No transcripts or customer details in analytics. Privacy controls apply.
- Added /chat/question and /pixel-guide using current store hours, repair catalog and public workshop schedule. Event dates require verification. HQX schema, duplicate handling and four existing summary tests checked. Route selector tests passed. Pending production verification of site handoffs, Tawk and morning report. No additional live intake authorized.

### 2026-12-30 — Inventor Lab Phase 1E production verification

Released 3862b6d3641c7447e61b82f2c174e7bdd3466964 on Vercel dpl_FJSyYpcM9yhFErXiWZZ2b3CSFkSS. Public Chromium checks passed at 320, 390, 768 and 1440 px through review including safety screening and private upload suppression. Verified Print Lab entry, sitemap, canonical and anonymous denial of staff queue, review and download. Rolled-back DB checks rejected duplicate confirmed slots and private model attachment. 22 local handler checks passed with stub identity/storage. Local customer history, binary STL form, staff confirmation and download controls passed at those four widths with sample records and mocked responses.

Keep Phase 1F on hold. Next verify an authorized live inquiry, staff alert, real account history and staff actions. Customer status is pull-based. Staff handles follow-up and appointment confirmation manually. Keep confidential transfer, signatures and charges disabled pending legal review.

### 2026-12-30 — Inventor Lab Phase 1E · nonbinding public intake

Added the Print Lab entry, quote examples, purpose screening, Central-time visit preferences, private-review requests, a verified-account geometry-only nonconfidential STL path, account and private-code updates, Print Lab staff follow-up, versioned acknowledgement and discovery metadata. Isolated inquiries from checkout. Confidential uploads, binding orders, payment and NDA execution remain closed pending counsel and disclosure review. No automatic customer email. Staff confirms manually. Applied RLS, service-only grants and 30-day expiry. Verified only server grants and cron, local typecheck, scoped lint and Chromium guest flow with simulated submission and tracking at 320/390/768/1440. Deployment and live verification pending. Next verify release and privileged paths before Phase 1F.

### 2026-12-30 — PixelNation Media Phase 1C verified and closed

After production fix 5d6137758937c576367155a2186e891a4e5eaa17, the owner used Save draft now. Independent production database readback confirmed the next revision and a versioned kit containing a hook, script, shot list, CTA and four populated channel captions. The draft remained unapproved. Earlier responsive checks used synthetic data and simulated saves. This live test confirms persistence. Test values need editorial review before release. No publishing, scheduling or Phase 1D work occurred during verification.

### 2026-12-30 — PixelNation Media Phase 1C draft preservation

The studio previously opened the saved concept without pending kit fields. Pass pending script, captions and master to concept editing, distinguish combined saves, add a near-template save action, verify returned revision and kit before success, reject placeholder rights evidence, and reset review for edits. No live workspace changes. Local TypeScript, scoped lint, 59 assertions and Chromium 320/390/768/1440 passed including combined save using synthetic data and simulated response. Production 5d6137758937c576367155a2186e891a4e5eaa17 READY on Vercel. All five modified code/test files matched GitHub readback. Confirm owner kit readback before Phase 1D.

### 2026-12-30 — PixelNation Media Phase 1C responsive and live deployment verification

- 68f654c6378eacc4729e318280d2c0991ed95774 READY. Real browser with synthetic preview fixture passed Production editor, batch board and handoff at 320/390/768/1440, generated faceless scripts, Jarvis brief, locked unapproved and conditionally unlocked approved test handoff, adaptation modal and signed-out save denial. Production signed-out API denied; DB revision and counts unchanged; preview link revoked. Owner production kit save/readback is remaining gate. No Buffer or RepairForge writes, no new subscriptions. Hold Phase 1D.

### 2026-12-30 — PixelNation Media Phase 1C · Content Production Studio

- Integrated script/shot/caption templates for all ten series, faceless workflow, batch groups, asset reference tracking, channel adaptations as separate draft ideas, copyable Jarvis brief and approval-locked Buffer handoff into the existing owner workspace. Versioned optional item metadata; no schema changes or seed writes. Server checks production completeness for new kits and invalidates changed approvals. Native integrations remain snapshots/manual handoff; no provider token, publication or paid service.
- 18 legacy and 31 production assertions passed, TypeScript and scoped lint passed. Production deploy and synthetic responsive preview verification pending; real owner save to be verified before Phase 1D. See docs/pixelnation-media-phase-1c.md. No production items modified by release.

### 2026-12-30 • Community Workshop Phase 2D
a615381e8ccbf8fa0a914789606ee551cc179d0b READY. 12 public pages and calendars, 69 booking units, public listing and guest controls passed. Portal sample passes decoded at 320/390/768/1440 with certificate and badges. Signed-out staff mutations returned 403, student data 401. Live admin redirected to sign-in. Staff tests used fixtures. Need authenticated walkthrough before 2E. No charges or remaining test rows.

### 2026-12-30 • Community Workshop Phase 2D
Applied 20261230232500_workshop_operations to PixelNation. Staff month calendar, 30s refresh, estimates after refunds and entered costs, supply counts and instructor, paid roster print, opt-in publication of private repeats with one date per day. Paid portal QR opens staff confirmation 30 min before start through class time. No live attendee changes. SQL rollback tests covered duplicates, draft isolation, paired booking and DST. 14 tests, tsc, targeted ESLint and synthetic Chromium 320/390/768/1440 including QR decode and PDF passed. Production verification pending. Hold 2E.

### 2026-12-30 — PixelNation Media Phase 1B verified and closed

- Owner performed the live mobile private save; production DB revision advanced from 2 to 3 at 17:23:58 Central. Readback retained calendar, external snapshot counts and timestamps, zero approved items/slot collisions, and denied anonymous and ordinary member table access. Vercel production READY and no reported error/fatal log groups in the inspected window. Previous synthetic responsive preview verified all six tabs at four widths. Phase 1B closure recorded for the implemented scope; do not imply real-time integration or owner desktop session testing. No publishing or scheduling. Await owner instruction for Phase 1C.

### 2026-12-30 — PixelNation Media Phase 1B verification update

- Owner confirmed live mobile dashboard read; isolated synthetic Vercel preview passed all six tabs at four viewport widths, edit/collision UI, campaign link, and unauthenticated save denial. Model/type/lint tests passed again, production DB unchanged and public API denied access. QA preview share revoked; branch not merged. Pending: authenticated production no-change save/refresh to confirm persistence. No advance to Phase 1C until recorded. See media Phase 1B guide.

### 2026-12-30 • Community Workshop Phase 2C
4d623ab35a5e93d47003539aef64d76d12280713 READY. Public guest access, email button actionability and sign-in route passed on the deployed site at 320/390/768/1440. The fixed mobile repair bar is absent from this portal. Deployed client with sample records passed history, certificate download and skills checks at all widths. Local handler tests with simulated guest, member, both and neither verified buyer scope and excluded other records. No live authenticated student or new email tested. Next use an authorized test booking for end-to-end acceptance. Phase 2D not started.

### 2026-12-30 • Community Workshop Phase 2C
6b3de946333d8cb33974b27fdae5ecc076c6711c READY. Verified live workshop entry points, noindex, private/no-store 401 for signed-out requests, 320/390/768/1440 guest and sign-in UI and production client with synthetic private data. Four PDF downloads passed PDF inspection. Fixed repair bar could obscure the code button. Hide it only on the student portal. TypeScript passed. Follow-up mobile check pending.

### 2026-12-30 • Community Workshop Phase 2C
Added /training/workshops/student with separate verified guest and member access, buyer-scoped records, calendar and management links, 12 practice sheets, four learning tracks, completion badges, related sessions and PDF downloads after attendance and completion. No schema or mail changes. TypeScript, scoped lint and 11 workshop tests passed. Synthetic UI exercised at 320, 390, 768, 1440 with PDF and worksheet downloads. Production verification pending. Next check live entry points and unauthenticated access. Real signed-in acceptance remains separate. No 2D.

### 2026-12-30 — PixelNation Media Phase 1B

- Added the private `/admin/media` Command Center and owner-only account entry, with independent media membership and server-only workspace storage. Migration `20261230223004_pixelnation_media_workspace` was applied and verified before release.
- January proposals, existing Buffer queue and RepairForge channel aggregate were imported into private storage only. No external scheduling, publishing, repair writes, public data disclosure, new paid services or customer changes. Buffer and RepairForge are timestamped read-only snapshots, not automatic synchronization; native tools remain authoritative.
- Local model rules, typecheck and scoped lint passed; responsive synthetic-browser CI and production owner acceptance are release verification gates. Do not advance to Phase 1C without recording outcome. See `docs/pixelnation-media-phase-1b.md`.

### 2026-12-30 • Community Workshop Phase 2B verification
Website bab42b5f0738f4ab40de21ca232b1d000b3128be and relay c45917fe0cbfb44579c0d7bc4c87572ed8baafd1 READY. Verified all 12 public pages, calendar timestamps and unique Facebook targets, guest flow through form display at 320/390/768/1440, staff redirect/API 403 and cron 401. Preferences valid-shape GET 200 and invalid token 400. Staff roster and consent UI tested with fixtures. Mock concurrency exercise generated one of each scheduled notice and one low-seat alert. Branded recommendation rendered at 320/390/1440 without overflow. No real inbox, signed-in staff, redeemed gift card or settled-charge test in this phase. Next verify new HTML in an authorized test inbox before 2C.

### 2026-12-30 • Community Workshop Phase 2B
- Existing ten-minute job now handles seven-day, 48-hour and two-hour windows, offers, support alerts with one or two paid places remaining, and optional post-attendance email. Review invitation at +2h, next relevant opening at +72h. No late reminder backlog. Follow-ups require a separate opt-in. Unsubscribe uses a confirmation POST and applies to the address across current bookings.
- Added Facebook sharing, channel-only tab attribution, and staff metrics in /admin/academy/workshops. Use utm_source=facebook, instagram, tiktok, youtube, google, email, qr or workshop_email. Email acceptance is not evidence of reading. No auto-posts.
- Relay c45917fe0cbfb44579c0d7bc4c87572ed8baafd1 deployed. 11 relay tests, six outreach tests, TypeScript, 320/390/768/1440 fixture checks and transactional SQL tests passed. Production website deployment pending. No customer sends or live payments in tests. Verify public pages and staff gate after deployment. Hold Phase 2C.

### 2026-12-30 • Chat 2B
- Added /chat and 24 fixed destinations for Pixel. Device selections use existing intake and the signed RepairForge quote bridge. Show transfer confirmation only on successful sync. No automatic bookings, transcript export, payment, or credentials in links.
- Status uses the existing tracker. Callback and Most Wanted requests go to shop inquiries. No connection to offline card files. Specialized requests use their own forms.
- Checked 21 selectors and 7 invalid inputs with node scripts/test-pixel-links.mjs. Production revision a355bd09bc25117c00e2b3cc7ff600dfc72b9c6a ready on Vercel. TypeScript and changed-file ESLint passed.
- Verified the menu and all 24 destinations in production Chromium at 375 and 1440 pixels without horizontal overflow. All 21 redirects and target anchors checked. Simulated PS5, callback and card submissions and successful status display at both sizes. A live mismatch returned 404 at both sizes. No real customer record was used.
- One authorized desktop test arrived in RepairForge Quote Center as PixelNation Internal Test, New, unquoted, Sony PlayStation 5 HDMI walk-in with Pixel source. SMS and receipt off. Left for staff review. No actual device or appointment.
- Pixel instructions saved and read back. Tawk preview returned PS5 HDMI and private status links. Fixed a scenario override and verified the callback link in a fresh preview. Updated interrupted request guidance. Direct agent tools remain upgrade-only. No subscription change. No physical handset, live matching ticket or full public widget conversation tested here. Next check those paths with a dedicated test ticket before Phase 2C. Hold Phase 2C.

### 2026-12-30 • PixelNation Media Phase 1A — operating foundation

Documentation-only phase. Added [docs/pixelnation-media.md](docs/pixelnation-media.md) with existing brand tokens, website/repair-first conversion constraints, ten editorial series, content review and reusable production/distribution/measurement workflows, privacy and rights gates, existing RepairForge attribution reuse, and scoped next-phase acceptance. Public operating standard read back from main and matched the authored text (commit c9b36a81571466cf3391c4478b941ac1144d7499). Read AGENTS.md, this handoff, relevant website sources, trust and AEO/GEO docs. Read-only Buffer channel and January queue audit completed; all existing scheduled records reconciled by Central time and no same-channel/time conflicts introduced in the private 31-day plan. Detailed queue, proposed calendar and numerical business KPIs are kept in the owner's private PixelNation-Media-Phase-1A.md brief, not the public repository. Its local validation covered every date, unique existing post reconciliation and all ten series. No application code, database, provider, account, subscriptions, payment, shipping, queue, posts or website deployment changed by this phase; deployment revision not applicable to documentation-only work. The signed-in admin surface, native analytics, actual media permissions and event-hours reconciliation remain unverified; January drafts and queued posts are not evidence of approved publication. Prior production verification remains untouched. Phase 1A documentation verified; Phase 1B not started. Next: inventory the existing owner/admin surface before implementing a private media command center, preserve Buffer/RepairForge source of truth and validate owner access and desktop/mobile in the next authorized phase.

### 2026-12-30 • Chat 1A

Production-only Tawk widget across public pages, guest-only Collector Hub, no initial load on private routes. Mobile offset for quick actions. TypeScript passed, chat and layout lint clean. Existing Hub Retry anchor lint warning remains. Production 282a6295e47ae703505ee1f1ab44337b74cae2b5 READY. Chromium with standard Chrome user agent verified one widget on home at 390px (47px above shortcuts) and phone repair at 1440px. Login at 375px made zero Tawk requests. Headless default user agent blocked by provider. Next verify AI response with an authorized chat message.

### 2026-12-30 • Card Arcade 1A

Production 034050db77c70f26a1a860736716c0708c2ecbe8 READY. Chromium 320, 390, 768, 1440 passed full game, restart, mismatch, replay, scores (blocked storage at 320), no fixed repair bar, corrected arrow, guest Hub round trip, Community menu and TCG entry. Active member Hub rendered with stubbed auth and empty pn_collector load, entry into production arcade passed at all widths. No production member session tested. TypeScript clean, arcade lint clean. Header ESLint flags two pre-existing /#visit anchors. 22 Hub tests passed. Next verify real member session and publisher use rights before card integration. Phase 1B not started.

### 2026-12-30 • Card Arcade 1A

Release 3e00690d live. TypeScript, arcade ESLint, 22 Hub tests passed. Chromium production at 320, 390, 768 and 1440 passed full rounds, restart, mismatch, replay, guest Hub round trips and score retention (storage blocked at 320). Sitemap includes arcade. Follow-up removes fixed repair bar on /arcade only and replaces missing arrow glyph. Follow-up deployment and member verification pending. Do not start 1B yet.

### 2026-12-30 • Card Arcade 1A

Added /arcade, original Pixel Pairs warm-up, guest and active member Hub links, Community navigation, TCG and sitemap. Local arcade lint rerun clean. Deployment and cross-device smoke tests pending. Best move count stays browser-local. No binder writes. TCGKingdoms catalog has image references, no game-use authorization verified. Keep publisher artwork out pending clearance. Verify before 1B.

### 2026-12-30 • PixelNation 1G Search Console — sitemap accepted and answer center queued

Follow-up in the verified pixelnation.co domain property: Google now reports sitemap Success, last read Dec 30, with 200 discovered pages. URL inspection for https://www.pixelnation.co/repair-answers reported Discovered – currently not indexed; the live indexing request was accepted and Google confirmed addition to the priority crawl queue. This is not confirmation of index inclusion or ranking. The native Jarvis GSC connector remains deployed but uncredentialed because the browser received HTTP 403 from Google Cloud Console; no OpenSEO or paid external calls. Next securely configure the read-only service account and verify a real scheduled aggregate read.

### 2026-12-30 • PixelNation 1G AEO/GEO — Search Console follow-up

Verified existing pixelnation.co domain property and actual Google generative AI performance report through owner Google session. Previously absent canonical sitemap https://www.pixelnation.co/sitemap.xml submitted successfully; Google initially reported Couldn't fetch. Live XML returned HTTP 200 with 200 URLs including repair-answers; Googlebot allowed by robots. Recheck processing rather than claiming indexing. Jarvis native Google web and generative AI read integration deployed f2f5a9ed on both targets. Actual API read awaits Google Cloud service-account credential provisioning (Cloud Console HTTP 403 in browser). No PixelNation application change, no OpenSEO, no paid queries. Preserve subsequent RepairForge mail-in releases.


### 2026-12-30 • RepairForge Phase 1H.12 • Production verification

Application 53340949 and documentation refresh 9c4eaa83 READY. [Production Chrome verification](https://github.com/pixelnation1/pixelnation-website/actions/runs/52752673630) passed five simulated balance states at 320, 390, 768 and 1440 pixels, including link destination, stale input clearing and layout. Thirteen read-only and rejection checks passed across both production sites. The isolated signed bridge exercised real site handlers with a synthetic ledger from deposit through settlement and refund hold. The signed-in RepairForge dashboard confirmed new switches off.

Online collection remains off pending a controlled nonproduction Stripe Connect checkout and refund. No production charge, message, ticket, label or payment setting change. Shippo and Resend remain deferred.

### 2026-12-30 • RepairForge Phase 1H.12 • Private payment summary

Added validated payment status and amounts to the private mail-in timeline. Pending or disputed balances show no amount or checkout prompt. Eligible links use the existing RepairForge portal. Provider data, identifiers and unknown fields are discarded. The website handles no cards.

Scoped TypeScript and six route/render tests passed, plus isolated Chromium with seven simulated states at 320, 390, 768 and 1440 pixels. No live charge or message. Deployment unverified. Next verify the public page and signed bridge with the new RepairForge release. Online checkout stays off until a controlled Stripe test. Resend and Shippo remain deferred.

### 2026-12-30 • PixelNation 1G AEO/GEO — closure follow-up

Verified latest docs release 6f99834f READY (dpl_2VK5WTzSpBnK6KxCSbkaugHThQCD). Ran all eight unbranded prompts independently using ChatGPT web retrieval, up to five returned results each. PixelNation found in 4/8: local repair, local PS5 price, board repair, training. Not in five sampled results for national PS5, Xbox, dead-phone recovery and local appliance repair. Not Google rank, independent ChatGPT answers or external provider citation measurement. A weekly private PixelNation AI Search Watch was created for Monday mornings Central, beginning Jan 4; distinct from Jarvis native monitoring. OpenSEO connection proposed for actual engine-specific citations and Search Console, not connected or activated, no paid runs. Owner content approval is pending; published answer copy intentionally not personally attributed. Phase 1H remains on hold.

| Prompt ID | Web retrieval sample | Returned source URLs |
|---|---|---|
| local-repair | Present | <https://www.pixelnation.co/> · <https://pixelnation.co/> · <https://www.mccoyselectronics.com/locations/emporia-ks> · <https://pixelnation.co/mail-in-repair> · <https://www.mccoyselectronics.com/contact-us> |
| ps5-price | Present | <https://www.pixelnation.co/> · <https://pixelnation.co/> · <https://pixelnation.co/services/hdmi-repair> · <https://pixelnation.co/locations/emporia/hdmi-repair> · <https://screenfixkc.com/game-system-and-controller-repair/> |
| ps5-mail | Not in returned sample | <https://www.consoledoctor.us/PS5-HDMI-Repair> · <https://www.stopnfixnyc.com/mail-in-repair/> · <https://ironpointrepair.com/ps5-repair> · <https://www.ezgadgetrepair.net/mail-in-repair/> · <https://www.consoledoctor.us/HDMI-Port-Replacement> |
| xbox-mail | Not in returned sample | <https://www.joesge.com/collections/xbox-series-x-repair-services> · <https://shopgameworld.com/repair/xbox/> · <https://shopgameworld.com/repair/> · <https://selectelwireless.com/mail-in-game-console-repair/> · <https://ironpointrepair.com/xbox-repair> |
| data-recovery | Not in returned sample | <https://www.gillware.com/phone-data-recovery-services/iphone-data-recovery/> · <https://flashfixers.com/android-phone-data-recovery-service/> · <https://www.drwiztech.com/data-recovery/cell-phone> · <https://www.stopnfixnyc.com/data-recovery/> · <https://myfixitusa.com/phone-data-recovery/> |
| board-repair | Present | <https://pixelnation.co/services/microsoldering> · <https://www.pixelnation.co/locations/wichita> · <https://pixelnation.co/locations/wichita> · <https://pixelnation.co/board-repair> · <https://www.geekmatics.com/board-level-repair-microsoldering> |
| training | Present | <https://www.pixelnation.co/> · <https://pixelnation.co/training> · <https://www.pixelnation.co/training> · <https://www.pixelnation.co/training/faq> · <https://www.pixelnation.co/about> |
| appliance | Not in returned sample | <https://appliancepartsspecialist.com/contact-us> · <https://www.searshomeservices.com/locations/ks/emporia> · <https://www.searshomeservices.com/locations/ks/emporia/sears-appliance-repair/511-commercial-st> · <https://appliancepartsspecialist.com/appliance-repairs/> · <https://www.guionsshowcase.com/> |

### 2026-12-30 • PixelNation 1G AEO/GEO – recorded release verification

Production verified at 12:08 UTC: application debd7cf72d and documentation refresh 285783699f READY (dpl_HGTt19u6LRACKrVVYHZWyccAfiQG, dpl_5SyryCDH12zY114nuz38pJYdxkjW). [Cross-system Chromium QA](https://github.com/pixelnation1/pixelnation-website/actions/runs/52746320572) passed 44 assertions at 320, 390 and 1440px: 18 answers, pricing, canonical, no answer-center overflow, local and mail-in intake, direct answers, owner gate, Jarvis shell, simulated AI tag/referrer, crawler exclusions and sitemap. All outbound test submissions intercepted; no production ticket or analytics event. Live answer page returned 200 on current deployment. Search results already expose older repair pages; fresh index/citations unverified. No new customer cases or named expert approval fabricated; available evidence and published service policy only. Owner review and actual AI citation measurement remain open.

### 2026-12-30 • PixelNation 1G AEO/GEO expansion • candidate

18 answer-center questions, direct-answer sections, knowledge and documented evidence links, entity founder connection, public crawler policy, existing private exclusions, reserved AI-referral attribution using current RepairForge contract. Prior 1G URLs preserved. See docs/ai-search-authority.md. Preview, production and cross-system tests pending. No claim of rankings or actual AI citation coverage.

### 2026-12-29 • PixelNation Conversion 1G • Production verified

PixelNation application ec0cca3026465f2622f8023bf7f52f62252f3bb5 and documentation refresh aac9ce2a8f7e3390f111bc970fa799b819bd5148: Vercel production READY (dpl_2pqGtVTSoyfWixHC6kpXLCQki5LL and dpl_Dy7rdt1WfKLN1CZ1dN4fgsmJa7CJ; latter confirmed on www.pixelnation.co). The four new nationwide guides are live at /mail-in-repair/{ps5-hdmi-repair,xbox-repair,board-repair,data-recovery}; each points to the unchanged preselected intake. Sitemap 255 → 199 unique public URLs: 60 regional city-service duplicates removed from indexing with noindex/follow, 4 nationwide guides added; URLs remain available, seven city hubs and ten Emporia service combinations remain indexable. Sampled 18 valid routes returned 200 and five invalid slugs returned 404 rather than the prior 500s. One physical LocalBusiness node on sampled repair pages and national Service schema, truthful Emporia-only storefront, approval-before-shipping, canonical metadata and current displayed FAQ content.

[Production desktop/mobile Chrome QA](https://github.com/pixelnation1/pixelnation-website/actions/runs/52667468062) passed 138 assertions at 320/390/1440px, all four national guides and their preselected service/label, local repair form, schema/canonicals, overflow, regional noindex, sitemap, five invalid routes and signed-out RepairForge protection. Initial QA run stopped on a test-only ReferenceError; corrected and rerun successfully. Unsigned RepairForge integration rejected (401); read-only service-role pn_trust_public call count increased 2 → 3 after a privacy-signaled website trust page read, demonstrating production signed connectivity. No live repair ticket, message, analytics event, label or payment submitted; actual signed-in owner session and new live repair creation not tested. No RF application/database changes. Scoped error/fatal scans for both new PixelNation deployment IDs and RepairForge returned no groups within observed 10 minutes. Sitewide pre-change logs included errors during the old-route audit; not a clean historical claim.

Search Console access, recrawl/indexing, rankings and organic conversion gains have not been verified or claimed. Submit/recheck the sitemap in Search Console when authorized; no new provider or credentials needed for this release. Phase 1G technical release verified; Phase 1H (abandoned inquiries, follow-ups and revenue recovery with Jarvis) not started.


### 2026-12-29 • PixelNation Conversion 1G • SEO implementation (verification pending)

One actual Emporia storefront; nationwide approved mail-in for eligible electronics. Added four specialty guides for PS5 HDMI, Xbox, board repair and data recovery, with existing preselected RepairForge intake links. Preserved 70 city/service URLs but intentionally noindex/follow the 60 non-Emporia duplicate combinations and exclude those from sitemap; city hubs, Emporia specialty pages and main service pages remain indexable. Unknown city/service slugs return notFound; corrected duplicate business JSON-LD, title suffixes, displayed FAQ schema and shipping instructions. Existing private form routes, payment, shipping, consent and prior phases unchanged. Search Console indexing, rankings and conversion uplift are not yet measured. Deployment and browser QA must be recorded before Phase 1H.

### 2026-12-29 • PixelNation Conversion 1F • Closed at owner-approved scope

Nathan explicitly elected to skip the remaining four items altogether: live Google review synchronization, dedicated photo upload/redaction/approval management, automated review-request delivery, and authenticated owner publication/withdrawal end-to-end testing. These are intentionally excluded from the roadmap, not implemented or verified; they are no longer release gates. Preserve the already-deployed direct Google links, existing approved repair gallery, manual review candidate workflow, and private case-study management. Continue to require documented customer permission and accurate, redacted evidence before publication; no automated outreach or new provider activation. The production verification recorded below stands. Phase 1F is closed at the revised scope and Phase 1G may begin when requested. No application or database changes were made by this scope decision.


### 2026-12-29 • PixelNation Conversion 1F • Trust release verified; phase still open

PixelNation application 92b192db / documentation refresh 2c8b861c and RepairForge application 1192fc10 / refresh 42092dbf are on production. Vercel READY, live HTML verified both deployment IDs (PixelNation dpl_AEM7Cm3bEHCVDAAATGGYuAREgCt8 and RepairForge dpl_Hp2gdzXnT2NTe7DKiWNAD5T3Zhtc). [Live browser QA](https://github.com/pixelnation1/pixelnation-website/actions/runs/52664739065) passed 79 checks at 320/390/412/768/1024/1440px, both gallery images, links, homepage, width, and signed-out protection. Nine post-release URLs answered 200 after redirects, including both RF domains redirecting the private route to login. Unsigned trust bridge request returned 401, private no-store. The RF service-role aggregate pn_trust_public invocation count increased 1 → 2 after one privacy-signaled public trust page read, confirming the live signed read reached production RF; the approved case list is empty. No customer ticket, case, email, review, label, payment, or analytics event was created by these checks. Both release error/fatal aggregate scans returned no groups in the observed ten-minute window.

[Branch regression](https://github.com/pixelnation1/repairforge/actions/runs/52664101925) passed typecheck and 796 tests in 116 files (including eight trust model tests); [master regression](https://github.com/pixelnation1/repairforge/actions/runs/52664680562) succeeded. Both applied migrations 20261230023049 and 20261230023508 match their recorded SQL; 18 isolated SQL assertions passed including stale approval, privacy, withdrawal and tenant/owner denial. RLS and no anonymous/authenticated direct table/RPC grants verified. The history inventory script reports 79 baseline versions and five forward files; the two new migration ledger records match. Preview writes and switched staff sessions denied by design. Signed-in owner publication, nonempty live case rendering, and full device/physical verification remain untested. See docs/customer-trust.md.

Remaining 1F gates: Google Places/Business Profile API live sync (direct Google profile and review link are available, not live ratings); add owner-approved, permissioned and redacted image upload/management; actual case evidence and consent; configure and validate consent-based automatic review-request delivery with deduplication and provider test account (candidate preparation/template are manual only). Do not send test outreach to real customers or publish real content without permission. Existing ship/payment/communication activation remains unchanged. Do not advance to 1G until the owner confirms these gates or elects to defer them.


### 2026-12-29 • PixelNation Conversion 1F • Trust publishing candidate

- Improve public customer trust using the existing Google profile, documented PS5 connector replacement, founder biography and invoice-specific warranty; do not claim a live rating or a confirmed functional test from photographs. Google review links are excluded from direction-click attribution. Mail-in approval, private tracking and separate postage are unchanged.
- RepairForge owner-only /reports/pixelnation/trust drafts text from a completed ticket, requires explicit confirmation of documented permission, true outcome and redaction for publication, and withdraws immediately from the no-store signed feed. No automatic ticket attachment or customer contact export. Review candidates and a neutral template are manual only; automated review delivery, live Google review API sync and new photo uploads remain pending.
- Additive RF migration 20261230023049 applied; 17 isolated PostgreSQL assertions passed for tenant/owner, draft, publish, withdraw and direct browser denial. Production read-only permission check confirmed RLS and denied anon/authenticated table and RPC access, zero cases. No customer records or contact messages created. Both application builds and live desktop/mobile checks pending. Stop before Phase 1G if any release gate remains.


### 2026-12-29 • PixelNation Conversion 1E • Production verified

PixelNation 4c6215c4 and RepairForge 5ceab032 READY. [Production browser suite](https://github.com/pixelnation1/pixelnation-website/actions/runs/52660185381) passed 106 checks across 320, 390, 412, 768, 1024 and 1440px. The expanded phone and desktop checks exercised campaign persistence, consent controls, GPC and DNT, cookies and referrer exclusions, signed-out report access and repair booking. The public event endpoint rejected a false confirmation. 42 site URLs passed. [RepairForge regression suite](https://github.com/pixelnation1/repairforge/actions/runs/52660696030) passed type checks and 788 tests in 115 files. 16 website tests and 13 isolated Postgres scenario groups passed. Verified production RPC permissions, signed-out redirects, owner restrictions in SQL and 7/30/90-day aggregates without copying customer records. A [live mobile campaign check](https://github.com/pixelnation1/pixelnation-website/actions/runs/52660046152) recorded one visit and one repair tap with the correct source. The isolated test visit was removed and the deletion verified. Unmeasured, labeled historical examples are excluded from the report without editing source records. Synthetic account tests exercised the report and five widths of link creation and fallback copy.

Simulated browser submissions and an isolated signed round trip tested a campaign through mail-in intake, deduplication, payment and partial refund. No production test ticket, payment, label or message. Physical devices, live owner login and a new real campaign payment remain unverified. Use /reports/pixelnation to create tagged public links. Attribution begins with first touch in a measured visit. Untracked requests can still count as verified website requests. No speculative revenue or automated follow-ups. Phase 1F has not started.

### 2026-12-29 • PixelNation Conversion 1E • Website measurement

Added first-party campaign and repair funnel tracking with a 30-minute idle limit in the current tab. Private pages, URLs, input values and raw referrers are excluded. No ad pixels. Browser GPC and DNT signals and the choice at /privacy-policy#repair-privacy suppress measurement. Events are deduplicated per visit. The server connects a source only after RepairForge acknowledges a repair. General inquiries, quarantined messages, replayed mail tickets and unconfirmed intake do not claim new conversions. Collection errors do not block submissions.

Owner dashboard and link builder at https://www.getrepairforge.com/reports/pixelnation. Link sources facebook, youtube_shorts, tiktok and google_business_profile. Use public campaign names only. Scoped TypeScript, five measurement tests, eleven existing website tests and isolated signed mail round trip passed. RF release 5ad60b2e ready. Preview and production browser tests pending. Next verify privacy preferences, the signed-out report gate, campaign links and repair regressions. Leave 1F, customer follow-up, Shippo and automated messages on hold.

### 2026-12-29 • PixelNation Conversion 1D • Production verified

Production 8523127e READY with application 8a498b2e. All 40 public URLs returned 200 after redirects. [Chrome on the live sites](https://github.com/pixelnation1/pixelnation-website/actions/runs/52656117794) passed 91 checks across 320, 390, 412, 768, 1024 and 1440px. Covered navigation, touch targets, repair search, tracking, form switching, PDF download and print request, access controls and uncached rejection of invalid private links. The expanded 320 and 1440 runs also covered native ZIP and ownership checks, Android, appliances, partner and shop flows, corrected contact details and retry identity. The small-screen photo and hint fit at seven tested widths.

Scoped TypeScript, 11 website tests and 56 RepairForge mail tests passed. Isolated signed tests exercised local quote routing, status contact matching, retries and mail-in ticket creation through the relay, PDF contents and approval handling. Browser submissions, ticket status and valid PDF responses used fixtures. No live ticket, customer message, postage or payment created. Physical phones, a paper print and scan, live inbox delivery and a signed-in customer case remain unverified. Shippo and automated dispatch unchanged. Phase 1E has not started.

### 2026-12-29 • PixelNation Conversion 1D • Small-screen follow-up

Production c0ffb0e2 with e553397e passed 40 URL checks and [85 browser checks](https://github.com/pixelnation1/pixelnation-website/actions/runs/52654887005). An earlier 320px check caught a 228px overrun, reproduced before styling while the desktop device photo used its intrinsic width. With styles loaded, the same page had no horizontal overflow across seven widths. The updated browser run waits for document and fonts and checks both before and after input.

Added an intrinsic image width cap for loading and shortened phone hints to fit the fields. Seven routing tests and scoped TypeScript passed again. Preview and production check of these refinements pending. No changes to submissions, permissions, integrations or fees. Keep Phase 1E on hold.

### 2026-12-29 • PixelNation Conversion 1D • Booking on mobile and desktop

Shortened the path to the request on mobile. Kept quotes, repair method, fee and approval guidance visible. Grouped shipping and contact fields, kept optional details collapsible, added larger touch targets and keyboard hints, and moved fixed shortcuts out of the way of booking. Improved first-error focus, retry feedback, photo preparation and confirmation visibility. Guarded repeat submissions and preserved entries when switching intake methods, including Android ownership and data choices. No new browser persistence, shipping activation or provider changes.

Scoped TypeScript, seven routing and four mail/read tests passed. Local Chromium exercised general, partner, local, mail-in, Android and appliance forms with simulated replies. The signed PixelNation → relay → RepairForge round trip passed with isolated SQL and offline delivery, including deduplication, PDF, access control and outages. No production test data. Preview and live browser checks pending. Next, check the build, publish after verification, retest production on mobile and desktop, then stop before Phase 1E. Physical devices, print hardware, inbox delivery and real account processing remain unverified.

### 2026-12-29 • PixelNation Conversion 1C • Production verified

Production served 419eac55 with the 2e511d5e tap fix. All 35 public URLs returned 200 after redirects and carried this release. [Production Chrome run](https://github.com/pixelnation1/pixelnation-website/actions/runs/52651493107) passed 66 checks at 320, 390, 412, 768, 1024 and 1440 pixels. Direct taps near the bottom at 320×635, 390×600 and 412×610 each triggered one status request. Verified the primary menu, focus and Escape, both repair choices, four mail shortcuts, price lookup, service links, tracking, print tracking, reprinting, PDF control requests and the legacy tracking redirect. Signed-out staff access was denied and invalid tokens received uncached 404s. Scoped type checks, nine site tests and the isolated signed RepairForge round trip also passed.

Browser intake, ticket status and PDF responses were synthetic. No production customer, ticket, email, payment or label created. Hardware, inbox delivery and a real signed-in repair remain unverified. Shippo and automated dispatch stay paused. Phase 1C complete. Phase 1D mobile usability is next and has not started.

### 2026-12-29 • PixelNation Conversion 1C • Mobile tracking follow-up

Preview and production 65d008d4 reached READY. 35 public URLs loaded successfully. [Six-width live browser checks](https://github.com/pixelnation1/pixelnation-website/actions/runs/52650863444) passed using synthetic intake and tracker responses after waiting for the page to settle. Signed PS5 round trip, duplicates, custody, documents, denied access and outages passed with isolated SQL and offline delivery.

Extra short-screen checks found that the fixed actions could reappear between pointer down and release when a field lost focus. Direct taps failed on 320×635, 360×640 and 390×600. With the bar hidden through form interaction and a brief delay before it returns, those exact taps each delivered one lookup and reset successfully. Tracking links jump directly to their forms. Next verify this CSS revision and the bottom-edge tap on the live site. No changes to the backend, contact providers or shipment approvals.

### 2026-12-29 • PixelNation Conversion 1C • Navigation and homepage

Replaced the crowded header with Repair, Mail-In Repair, Shop, Academy, Community and Contact. Kept account, Collector Hub, the Print Lab, partner and educational destinations. Added a permanent tracking shortcut and routed the legacy tracking URL to the tracker. Separated RF check-in code lookup from private mail-in status and reprinting. The Emporia drop-off path leads with devices. Nationwide repair has a dedicated call to action and four shortcuts. The home page keeps price search, resume, warranty terms, reviews, repair photos and visit information. The offer dialog respects open menus.

Scoped TypeScript, four integration/read tests and five intake routing tests passed. Local Chromium ran the home components across phone, tablet and desktop layouts using simulated status, login and destination pages. Preview and production verification pending. Next check published navigation, tracking and the RepairForge intake without creating a real order. Physical devices, store hardware and inbox delivery remain unverified. No changes to mail-in approval, postage, providers, payments or analytics.

### 2026-12-29 • RepairForge Phase 1H.11A and 1H.11B • Production verification

Production 001700d3 READY with application 31228117 and RepairForge d93cc5f5. [Chrome on the live sites](https://github.com/pixelnation1/pixelnation-website/actions/runs/52640569400) passed at 320, 390, 768 and 1440 pixels, including validation, private link, PDF download with intercepted synthetic responses, reprint entry and protected queue. Invalid document and timeline tokens were rejected without caching. No live intake or customer messages were sent during verification.

Next, test a physical printout with the store scanner and a signed-in test repair. The existing Graph relay reports acceptance only. Contact customers manually about shipping approval until RepairForge automated delivery is configured and tested. Shippo and payments remain deferred.

### 2026-12-29 • RepairForge Phase 1H.11A and 1H.11B • Mail-in contact recovery

Kept the shared printable paperwork flow from 1A/1B. Added syntax validation, safe private link copying, stale timeline clearing, correction guidance, duplicate credential rejection and signed confirmation outcomes. The Microsoft Graph relay reports acceptance, not inbox delivery. A failed status report leaves the original repair link available.

Nine local tests, scoped types, ten simulated relay scenarios, small and large Chromium layouts and the cross-repository PS5 intake using offline Graph passed. No real customer submission, email, payment or postage. Preview 366818ab ready. Production pending. Next verify the public flow and test the printed barcode at the counter.

### 2026-12-29 • PixelNation Conversion 1A and 1B • Production verification

Production 1b2243ad and the original 93fedc40 READY. [Live browser run](https://github.com/pixelnation1/pixelnation-website/actions/runs/52639876715) passed the price finder, legacy mail-in redirects, direct form, contact, mobile software, staff login and uncached invalid token checks. Chrome at 320, 390, 768 and 1440px checked the deployed UI using intercepted submissions and fixture PDF downloads. No real repairs were submitted. Both signed reads returned private 404s for a dummy token. The isolated signed PostgreSQL round trip verified the real PDF, confirmation relay and outages. Hardware and inbox delivery remain unverified. Shippo and automated stage notices stay paused. Stop before 1C.

### 2026-12-29 • PixelNation Conversion 1A and 1B • Live verification and private responses

Production 93fedc40 served the new intake. Live Chromium checks passed for the repair wizard, contact and mobile software paths, legacy PS5 route and staff login at 320, 390, 768 and 1440px. The invalid timeline link returned 404 with the platform default cache directive. Added explicit private no-store on failures, origin validation and a distinct unavailable response when the bridge fails. Two targeted offline route tests passed with no network calls. Preview, redeploy and repeat live checks pending.

### 2026-12-29 • PixelNation Conversion 1A and 1B • Shared intake and mail-in paperwork

Mail-in routes use one shipping intake with server-checked pricing, a single submission, safe retries, preserved form state and separate drop-off, appliance and partner paths. Customers can print a prefilled PDF, download it or reprint from their private timeline. The authenticated receipt relay can attach a reduced copy. Shipping approval, label purchase and paid repair authorization remain separate.

Five routing tests and scoped type checks passed. Isolated Chromium passed 12 submission simulations and 12 layout checks across 320, 390, 768 and 1440px. Download and blocked/no-viewer fallback passed, the viewer was simulated. Offline RepairForge and relay integration passed. Preview and production checks pending. No live customer records, provider messages or Shippo changes. Next verify deployment and public routes before 1C. See docs/mail-in.md.

### CH2Q · Production checks · 2026-12-28

Vercel production 515a6460 ready. Live Chromium guest checks passed at 320, 390, 768 and 1440px for set search and pagination, one-away, owned, missing and wanted jumps, CSV, comparison sharing and reset. Isolated member and cross-account tests passed including stale writes and public board exclusion. Live QA login at 22:33 UTC returned 503 from the site with Supabase 429 over_email_send_rate_limit. No new sign-in email. Next verify a temporary private want from the set view across both layouts and remove it once mail service permits.

### CH2Q · PixelDex pair progress by set · 2026-12-28

Open phase scoped to English pair progress within each expansion. Search set names or codes and filter by in progress, one away, with wants or complete. Jump directly to the matching checklist. No new persistence or public data. Scoped type check and 50 tests passed. Isolated PostgreSQL and Chromium at 390 and 1440 passed private set navigation, reload, export and removal. Production pending. Next check live views and verify customer login if the sender allows it.

### CH2P · Production checks · 2026-12-28

Vercel release ce8cf09d ready. Live guest browser checks passed at 320, 390, 768 and 1440px for pair filters, owned and wanted states, CSV, pagination, sharing, swap and invalid links. All 48 automated tests passed. Isolated signed-in browser tests at 390 and 1440px passed for saves, reload, export and removal. Separate account isolation and stale write checks passed. Production login returned 503 at 22:28 UTC. Supabase logged 429 over_email_send_rate_limit and no new QA link arrived. Next verify a live private want across mobile and desktop and remove the test change after email delivery resumes.

### CH2P · Pair checklist · 2026-12-28

Interpreted open phase as one combined English print checklist for a PixelDex comparison. Filter by set, search, missing, wanted or owned. Toggle private wants using the existing field guide, page through prints and export the full filtered list to CSV without binder or pricing fields. No new schema or outgoing messages. Scoped TypeScript and 48 tests passed. Isolated PostgreSQL and Chromium at 390 and 1440 passed want persistence, reload, filtered export, removal and prior comparison, binder, history and trade checks. Production pending. Next verify the public pair link, account saves and sender quota.

### CH2O · Production checks · 2026-12-28

Vercel release bbe99734 ready. Live guest Chrome at 320, 390, 768 and 1440 passed save, reopen, missing-checklist jump, swap, clipboard, separate browser without saved pairs, removal, picker and invalid-link fallback. Isolated PostgreSQL checks verified account separation, board exclusion and stale-write rejection. Real QA login blocked by Supabase email quota HTTP 429. Site showed unavailable and no private production writes occurred. Next verify pair save at 390, reload at 1440 and remove the test pair once delivery recovers.

### CH2O · Saved PixelDex comparisons · 2026-12-28

Open phase interpreted as private saved pairs, English print progress and navigation to each species’ missing checklist. Up to 20 pairs per account, reversed duplicates excluded. Guest saves reset with the preview. Existing public links still carry only species IDs. No schema changes. Scoped TypeScript and 45 tests passed. Isolated PostgreSQL and Chromium member checks passed on 390 and 1440 including save, reload, missing prints, removal and prior binder, hunt, history and trade workflows. Production pending. Next verify live guests and attempt QA login within sender limits.

### CH2N · Production checks · 2026-12-28

Vercel release c82c18ad ready. Live guest Chrome at 320, 390, 768 and 1440 passed direct pair, swap, clipboard, new guest context, species picker and invalid link fallback. Both comparison sprites verified at 390 and 1440. Real customer email login worked. One live QA session at 390 and 1440 passed comparison and switch, private hunt save, desktop reload and removal. No public listings. Prior email quotas remain a general release consideration. No external DNS changes. The previous inactive Vercel domain assignment is unused. Next gather beta feedback on comparisons.

### CH2N · PixelDex comparisons and public links · 2026-12-28

Subdomain dropped by request. Remove the unused host redirect, keep www.pixelnation.co/collector-hub as the only destination and leave external DNS unchanged. Open phase interpreted as comparison search, swap and sharing a profile or pair using validated species numbers only. Both roles use the same guide with their own data. TypeScript, 42 tests and isolated PostgreSQL member Chromium flows at 390 and 1440 passed including comparisons and private hunt, binder, history and trade checks. Production pending. Next check shared links and QA login.

### CH2M · Production verification · 2026-12-28

Release c76dd93f ready. Live navigation, OG metadata, canonical and layout passed in Chromium at 320, 390, 1024, 1280 (rerun) and 1440. Guest binder, PixelDex, hunt, mocked feedback request and registration passed on phone and desktop. Real QA link and one session at 390 and 1440 passed home-to-Hub, feedback form, saved hunt reload, visit correction and historical binder add. Removed QA search, receipt and card, verified empty binder and signed out. No feedback sent. Sitemap includes Hub. PDF, QR PNG and share image matched live. QR decoded correctly. Pending GoDaddy DNS CNAME collect to ec6e2f97b20da1d6.vercel-dns-017.com. Verify HTTPS redirect once live.

### CH2M · Public launch · 2026-12-28

Header and homepage placement, TCG entry, guest preview, account CTAs, social artwork, sitemap, feedback via existing contact workflow for both roles and downloadable QR sign. Vercel accepted collect.pixelnation.co. Host redirect targets the canonical www Hub to share account cookies. External DNS not yet connected. Printed PDF decoded to canonical URL. Production build and desktop/mobile verification pending. Next verify public navigation, metadata, account access and DNS.

### CH2L · Production checks · 2026-12-28

Vercel release 9fa169da ready. Live guest Chromium passed at 390, 768 and 1440 and an individual 320 rerun after a parallel budget timeout. Verified a 4.49 ceiling excludes a 4.50 card, a 5.00 ceiling includes it, saved criteria restore, deletion and demo reset work. Private reload and seen counts passed with isolated member sessions at 390 and 1440. Live sign-in was blocked by Supabase email quota HTTP 429, surfaced as 503. No live private saves. Next check private saved search across both layouts after email recovery and clear QA search.

### CH2L · Saved hunts · 2026-12-28

Interpreted the open phase as up to 20 private saved searches in My card hunt, with optional In store price ceiling, matching target counts and channel-specific new counts. Refresh or reopen to check availability. No outgoing alerts. Guest searches reset on exit. Uses the existing versioned library. Scoped TypeScript, 39 automated tests and simulated account tests with isolated PostgreSQL and Chromium at 390 and 1440 passed, including price boundary, reload, seen status, removal, visits, historical filing and trade regression. Production pending. Next verify guest and live QA account, subject to email quota.

### CH2K · Production checks · 2026-12-28

Vercel release f5847eb8 ready. Live guest Chromium passed review, correction, cancel, binder filing, insights, history deletion, duplicate warning and PixelDex at 320 (individual rerun following a budget timeout), 390, 768 and 1440 px. Isolated member tests verified corrections, private saves and reload on phone and desktop. Fresh production login remains unverified for this release. The sender returned HTTP 429, the app displayed the outage with HTTP 503 and no live QA writes occurred. Resend domain access still unavailable. Next confirm real history correction and filing after sender capacity is restored and remove QA entries.

### CH2K · Visit review and corrections · 2026-12-28

Open phase interpreted as reviewing unfinished visit records. Filter missing costs or unfiled finds, correct budgets and costs, and review a historical card for addition to a binder. The receipt and binder save together with the current library revision. Existing pins, wishlist and listings remain unchanged. Guest edits are temporary. Scoped TypeScript, 36 automated tests and isolated member Chromium/PostgreSQL checks at 390 and 1440 passed, including negative cost validation, historical filing, reloading and deletion. Production pending. Next verify guests and live QA login. Sender quota still a risk.

### CH2J · Production verification · 2026-12-28

Vercel release 207dccc1 ready. Guest Chromium passed at 320, 390, 768 and 1440 px. Mocked 503 on deployed login led to the demo at 390 and 1440. Real QA email arrived and the link opened a live account. One Chromium session at 390 saved a visit and binder copy. At 1440 after reload, budget, receipt, CSV and finishing a visit passed. Both layouts passed history reload, search, insights, 30-day filter and binder breakdown. Deleted QA receipt and card, confirmed empty binder after reload and signed out. No listings created. Isolated multi-date checks also passed. Delivery capacity for general customers remains unresolved. Next verify the sender domain and configure production email delivery once provider access is available.

### CH2J · Visit insights and email outage handling · 2026-12-28

Interpreted open phase as private visit summaries with all-time, 30 and 90 day filters, search, binder counts and budget performance. Unknown costs excluded from within-budget wins. No database changes. Login returns a generic outage for sender quota or server failures, keeps account-specific responses indistinguishable and offers Collector Hub guest access. No sender configuration changes. Scoped type check, 34 tests, 5 mocked delivery outcomes and simulated member PostgreSQL/Chromium checks at 390 and 1440 passed after fixing a first-visit render error. Deployment pending. Next check live guest and QA login. Resend access requested.

### CH2I · Production verification · 2026-12-28

Release 340f5f6f ready. Guest Chromium passed on www.pixelnation.co/collector-hub at 320, 390, 768 and 1440 px including finish and cancel, history search, over-budget details, delete confirmation, duplicate detection and PixelDex. Additional isolated same-account checks passed across 320, 1440 and 390 including carried priority, missing cost, stale write rejection and second-account isolation. Live QA login remains open. Supabase rejected the sign-in email with HTTP 429 after cooldown. No production QA writes or provider changes. Next verify private visit creation, history reload and cleanup with a live account when email delivery is available.

### CH2I · Private store visit history · 2026-12-28

Interpreted open phase as finishing visits. Review and save found cards, recorded spending, missing costs, budget, binder destinations and reviewed print details. Carry outstanding priorities forward with a fresh budget. Search or remove individual visits independently of binder copies. Uses existing private revision checks. Guest history resets on exit. Scoped TypeScript and 32 tests passed. Chromium with simulated member identities and isolated PostgreSQL passed review, history reload, search, deletion, binder preservation and trade regression at 390 and 1440 px. Production pending. Next verify the guest demo and dedicated QA account on production. Previous sign-in emails were rate limited.

### CH2H · Production verification · 2026-12-28

Production release 256a82d8 ready. Guest Chromium tests passed at 320, 390, 768 and 1440 px on www.pixelnation.co/collector-hub including visit budget, export, review cancellation, custom binder, duplicate warning after re-pinning, reset, filters and PixelDex navigation. Member tests passed in isolated PostgreSQL at 390 and 1440 only. Real customer login remains unverified. The production magic-link form accepted the request but Supabase logged an email rate limit (429). No fresh link or live account writes. Next verify saving one private QA find, desktop reload, removal and sign-out when email delivery resumes.

### CH2H · Store finds to binder · 2026-12-28

Open phase interpreted as moving a found card into a private binder with explicit review, editable print details, matching copy count and a saved receipt. The binder and visit save in one library revision. No cost transfer, wishlist changes, reservations or new listings. Demo is disposable. Scoped TypeScript and 30 tests passed. Isolated Chromium and PostgreSQL simulated members passed review, cancel, custom binder, foil edit, reload, cost separation and trade regression at 390 and 1440. Production pending. Next verify guest workflows and QA login on the production domain. Earlier email rate limits may affect account testing.

### CH2G · Production verification · 2026-12-28

Release a6088b8d deployed to www.pixelnation.co/collector-hub. Live Chromium guest visit, hunt filters, CSV, reset and PixelDex navigation passed at 320 (individual rerun after budget wait timeout), 390, 768 and 1440 px. Scoped TypeScript checks and 28 automated tests passed. Isolated PostgreSQL with simulated member sessions passed private visit persistence, budget, priority, found cost and export at 390 and 1440 px. Live signed-in verification remains open. Supabase returned HTTP 429 on magic-link delivery and no fresh QA link arrived. No mail settings changed. Next check after delivery recovers is to save a private visit on mobile, reload at desktop width, verify totals and CSV, clear QA data and sign out.

### CH2G · Store visit · 2026-12-28

Interpreted the open phase as a private visit checklist inside My card hunt. Pin, prioritize, mark found, record a cost, set a budget and export a checklist without prices. Signed-in data uses existing private library revisions. Guest state is disposable. No reservations, messages, inventory updates or automatic binder changes. Type check, 28 tests, and isolated authenticated Chromium on 390px and 1440px passed including reload and CSV checks. Next verify deployment, live guest and customer experience where email quota permits.

### CH2F · Production verification · 2026-12-28

Vercel deployed 699c1999. Guest demo filters, search, seen state, reset and PixelDex passed at 320/390/768/1440px. Dedicated production account signed in at 1440px. Confirmed private dashboard, refresh, search, PixelDex artwork, local lookup, star, card and wishlist. Reloaded the same signed-in browser at 390px and verified persisted changes. Removed test entries. Separate mobile email hit provider quota. No live offers or inventory changes. Independent touch and desktop authenticated tests used isolated roles and synthetic inventory. Production email remains a blocker for wider beta.

### CH2F · My card hunt · 2026-12-28

Combined private wishlist, wanted English prints and active visual binder goal gaps into a filterable hunt with on-open and manual matches, persistent seen status and an isolated guest demo. Existing library revisions and board permissions apply. No schema, email or SMTP changes. Scoped types, 23 tests, and isolated authenticated Chromium tests at 390 and 1440 passed including inventory, listing visibility, reload and trade workflow. Deployment pending. Next verify public production dashboard and authenticated views if email quota permits.

### CH2E.1–2E.6 · PixelDex live verification · 2026-12-28

Release 3252b646 succeeded. Public Chromium checks passed at 390px touch and 1440px, including portraits, filters, sample collection and mobile swipe. Evolution, French editions, gallery, Kanto and full screen checks passed at 320, 768 and 1366px. Downloaded and decoded all 1,025 standard and 1,025 shiny small sprites. Larger portraits checked by manifest with live samples. Signed-in PixelDex passed using isolated database identities at 390 and 1440px. Real sign-in was throttled by the built-in email sender. User deferred that retest. No additional messages scheduled. Next verify production authentication when delivery is available.

### CH2E.1–2E.6 · PixelDex · 2026-12-28

Guest and signed-in field guide now includes external species portraits, shiny variants, grid, list, type and generation filters, interactive stats, regional hunts, milestones, direct card adds, authorized stock and board lookup, full screen layout and swipe navigation. Verified 1,025 English names against PokeAPI species data and file presence for all regular/shiny sprites and portraits via PokeAPI/sprites tree d7b009d9. Artwork loads remotely and usage rights remain with its owners. Scoped types and 19 tests passed. Chromium with isolated authenticated roles at 390 and 1440px passed profile, private saves, listings, trade match and acceptance. Production pending. Next verify live guest and account views. SMTP limitation remains.

### CH2E · Delivery follow-up · 2026-12-28

Vercel confirmed a59f4b6a. No more production messages requested after the sender quota was reached. Both sessions logged out. The cross-layout persistence check used one resized signed-in browser after a fresh desktop email was throttled. Resend connector lacks domain read access. Production SMTP and a fresh external-address test remain outstanding.

### CH2E · Production customer verification · 2026-12-28

Real dedicated nonstaff customer verified. Separate desktop signup and mobile returning email sign-in, profile setup, private saves, reload, mobile to desktop layout persistence, goal update, wishlist, guide, CSV download, checklist and sign-out passed. No public trade. Test card and wish removed. Retry fix e834ae73 verified on both layouts. Built-in auth email provider returned 429 on another desktop request even after the short cooldown. Public email delivery is a blocker. Clarified generic form response without exposing membership. Copy deployment pending. Next configure production SMTP and verify external customer delivery before CH2F.

### CH2E · Email login and retry · 2026-12-28

Verified production signup, confirmation, profile setup, reload and logout at 1440px, plus returning email link at 390px touch with a dedicated customer account. Private goal, card and wishlist persisted. Field guide, CSV and checklist passed. Incomplete callback dropped the Hub destination. Keep the validated Hub path on retries. Six local callback cases passed. Deployment pending. Next retest live callback and cross-session persistence. No public listings or account privileges changed.

### CH2E · Production verification · 2026-12-28

Vercel deployed af742820. Live Chromium at 390px touch and 1440px passed sample visual binder, artwork loading, adding a card, target setting, missing filter, switching to French, field guide and login URL with Hub return path. Additional local UI smoke tests passed at 320, 768 and 1440px. Signed-in checks used isolated PostgreSQL and simulated auth identities as described below. No production sign-in, user edits or test listings. Next verify email authentication and save after reload with a dedicated test account.

### CH2E · Visual binder · 2026-12-28

Private set goal in the versioned library, current milestones, optional external artwork, missing slots and opt-in board recommendations. No migration. 994 starter records replace or supplement partial sets from TCGdex /v2/{language}/sets/{id} (MIT, TCGDEX-LICENSE.txt). 100,111 catalog rows across 1,058 localized sets, not exhaustive. Scoped TypeScript, 19 tests, render checks and Chromium at 390/1440 passed with two simulated authenticated identities on isolated PostgreSQL, including goal persistence, private card exclusion, wishlist matching and trade acceptance. Production pending. Next verify public deployment and real email login when a test session is available.

### CH2D · Production verification · 2026-12-28

Vercel reported success for e9ede3f6. Public /collector-hub returned 200 with the new checklist. Live desktop Chrome at 1363px displayed the email login return link and opened the sample field guide on Pikachu without horizontal overflow. Mobile and live signed-in edits still need verification. Next expand catalog coverage (base1 includes 69 entries).

### CH2D · Collector Hub polish · 2026-12-28

Added sample checklist, binder totals, retained filters during edits and lazy searchable set progress with paged missing cards. Coverage limited to available catalog records. No schema or stock changes. Scoped TypeScript with service stubs, guest/binder/checklist render checks and 17 import and discovery tests passed. Local Chromium binary missing. Production unverified at commit time. Next verify live guest flow and signed-in edits.

### CH2C · Production verification · 2026-12-28

Release a1b15b27 and Friday refresh d045a887 served /collector-hub on both domains. Live Chromium at 390 and 1440 px passed entry from /tcg, CSV, guide, binder and login return URL. Account testing used simulated auth, the actual component and isolated PostgreSQL. Deployed rollback-only SQL tests passed. Stock API rejected anonymous writes with a generic error, now distinguish 401/403. No real email session, current singles file or Square variation stock verified. Staff must seed stock using COLLECTOR.md. Do not sync older exports or link TCG Kingdoms accounts automatically.

### CH2C · Native Collector Hub · 2026-12-28

PixelNation login, private library, field guide, published trading, reservations, store meetings, staff moderation and stock matching. PixelNation migrations applied. Rollback-only SQL workflow passed, including private data isolation, rejecting non-participants, competing reservations and staff confirmation. Isolated PostgreSQL with simulated auth passed browser saves, reload, listing, trade and acceptance checks at 390px and 1440px. Local scoped type check passed after fixing Square response typing. Production release pending. Check store stock and real email auth. TCG Kingdoms sync deferred. See COLLECTOR.md.

### 2026-12-27 • Phase 1H.10 — payment and postage test readiness [skip ci]

- No storefront, credential or database edits. The signed PS5 intake passed again against an isolated database with a simulated shop relay. Nine mail-in tests passed locally. RepairForge [offline provider checks](https://github.com/pixelnation1/repairforge/actions/runs/52192536657) passed. Real provider sandbox checks have not run. Production checkout and automatic labels remain unchanged. Next configure RepairForge's mail-sandbox environment and validate provider results before any live change. Documentation rebuild pending.

### 2026-12-27 • Phase 1H.1–1H.9 — PixelNation pilot verification [skip ci]

- Live application 442a5d31 on pixelnation.co and www.pixelnation.co. Vercel READY, Friday Actions 52189559466 successful, automatic documentation refresh 7d33f1b4 READY. No separate site regression workflow ran. Checked mail page, PS5 selection, home, repair start and method restrictions. Partner route initially returned 404 during the rollout, then 200 on both production aliases.
- The website uses the RepairForge signed bridge. No PixelNation schema change. RepairForge migrations 20261227232726 and 20261227234339 applied. Existing real inquiry was a New quote with no matching subsequent ticket. Left untouched. New form requests capture one photo and consent. A private timeline accepts the original portal link. Shop communications and actual provider delivery remain unverified.
- Synthetic PS5 form and timeline passed in isolated Chromium at 390 and 1280 pixels. Signed route test used isolated PostgreSQL, stubbed delivery and HQX. Repeated requests yielded one ticket. Second device reused the matched customer and recorded consent. No production form submission, payment or shipping test. [Operations](docs/mail-in.md).
- Remaining 1H.2–1H.8 work in RepairForge includes provider sandbox validation, authenticated role walkthrough, label purchase, shipping refunds and insurance, Square checkout and posting, notification configuration and full shop automation. Shipping costs remain quoted separately. Review fee, shipping, packaging, return and warranty rules before launch. No existing settings changed.

### 2026-12-27 • Phase 1H.4, 1H.5 and 1H.9 — private timeline and payment records

- PixelNation can request a scoped timeline with a private link through the signed bridge. RepairForge generates downloadable issued invoice and ledger payment PDFs for matching enabled mail portals. Shop notification failures preserve the customer's saved ticket. Standard contact and partner paths preserved.
- Both initial previews READY. RepairForge verification 52188522345 passed. Isolated mobile and desktop Chromium form, queue and timeline passed at 390 and 1280. Eight targeted tests including signed requests, invalid tokens, delivery replays and return holds passed in local runs. Updated build and live verification pending. No real contact, postage, payment or test ticket in production. Provider credentials and further automation outstanding.

### 2026-12-27 • Phase 1H.1 and 1H.9 — connect nationwide intake to signed mail tickets

- Audit confirmed the website previously saved a quote only. No production submission replayed. Added return address, photo, consent, receipt request, PS5 service selection, reference and private portal handoff. Reused protected contact intake and the shop relay. Requires the new RepairForge mail operation before release.
- Preview pending. Synthetic database lifecycle tests passed in RepairForge. Live provider delivery, labels, rates and charges unverified and disabled for testing. Preserve existing wait-for-instructions policy. Next verify build and mobile form.

- **Current phase** — Confirm the active scope against the latest changes below.
- **Completed work** — See recent commits for recorded changes.
- **Tests** — No results recorded in this handoff yet.
- **Deployment** — Unverified. Check the deployed revision before assuming it is live.
- **Open issues** — Review [open issues](https://github.com/pixelnation1/pixelnation-website/issues) and pending checks.
- **Decisions** — No architecture decisions recorded here yet.
- **Next step** — Review [open pull requests](https://github.com/pixelnation1/pixelnation-website/pulls) and confirm outstanding verification before continuing.

## Repository activity

Updated on default-branch pushes, with a daily catch-up and manual run available in Actions. Keep phase notes above this section. Earlier entries remain in Git history.

<!-- friday:start -->
### Latest phase reference

- 2026-12-31 · [4330d75f9c](https://github.com/pixelnation1/pixelnation-website/commit/4330d75f9c16dca69b2b1934ec4552b7726a4324) · <code>PixelNationTCG Phase 1A record quota UI checks [skip ci]</code>

### Recent changes, newest first

- 2027-01-01 · [bc2a46804b](https://github.com/pixelnation1/pixelnation-website/commit/bc2a46804bd5da9880a1ac70d8448f42e1166a73) · <code>Local SEO 1B: restore card landing pages and improve Emporia repair pricing and search results</code>
- 2027-01-01 · [f75eec4927](https://github.com/pixelnation1/pixelnation-website/commit/f75eec492742b2fcd0a06c706dbea9ab3de720ed) · <code>Gaming 1A verify production routes and device checks [skip ci]</code>
- 2027-01-01 · [1e793361da](https://github.com/pixelnation1/pixelnation-website/commit/1e793361da78364ce5d6b1166d931814003d0189) · <code>Gaming 1A: restore gaming route and direct retired event and card URLs to current pages</code>
- 2027-01-01 · [2de1f42dcf](https://github.com/pixelnation1/pixelnation-website/commit/2de1f42dcfc0b64244e05154dbca7675a5d64d99) · <code>Gaming 1A: connect Emporia play, trade and collection visits to the repair-first site</code>
- 2026-12-31 · [3a71e22d2a](https://github.com/pixelnation1/pixelnation-website/commit/3a71e22d2a3e5d8c093cd318e9bc452838175bc2) · <code>PixelNationTCG 1B add isolated Square Sandbox payment and refund verification</code>
- 2026-12-31 · [aa7ca34c0c](https://github.com/pixelnation1/pixelnation-website/commit/aa7ca34c0ca7b172e73f74491852d4a897a3d8b7) · <code>PixelNationTCG 1B document verified production and isolated results [skip ci]</code>
- 2026-12-31 · [ce74d528c3](https://github.com/pixelnation1/pixelnation-website/commit/ce74d528c31f1c791ada43d6566c24d4abd50548) · <code>PixelNationTCG 1B fix mobile dashboard controls after checkout testing</code>
- 2026-12-31 · [78efa09c30](https://github.com/pixelnation1/pixelnation-website/commit/78efa09c3035ffccfb5ec0ae19da4d9ad6aae6c0) · <code>PixelNationTCG 1B record production checkout verification [skip ci]</code>
- 2026-12-31 · [76ea8fe3ea](https://github.com/pixelnation1/pixelnation-website/commit/76ea8fe3ea0db4f648d799b2020673754281bf4b) · <code>PixelNationTCG 1B launch inventory pricing and Square pickup checkout</code>
- 2026-12-31 · [5bfb8376c2](https://github.com/pixelnation1/pixelnation-website/commit/5bfb8376c2366bd549fdb86455cf34b58b881179) · <code>PixelNationTCG 1B: validate Emporia orders and Square checkout</code>
<!-- friday:end -->
