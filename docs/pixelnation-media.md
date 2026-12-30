# PixelNation Media — Phase 1A operating standard

**Scope:** documentation only. PixelNation Media is an editorial function inside PixelNation, not a separate legal entity, domain, brand account or paid service. The website remains repair-first for high-intent customers. Keep the existing navigation, canonical URLs, SEO, RepairForge intake and payment settings, Collector Hub, Card Arcade, TechLab, Print Lab, Academy, and trust/privacy controls. No application deployment or live integration is part of this phase.

## Audit and reuse

- Website: [PixelNation](https://pixelnation.co/) exposes repair, nationwide mail-in, tracking, pricing, trading cards, 3D Print Lab, Academy, Collector Hub, Card Arcade, TechLab, repair bench, technician resources and blog. Route an audience to the most relevant existing landing page, not a new media homepage.
- Repository conventions: AGENTS.md requires PROJECT_FRIDAY.md phase notes and preservation of its generated block. README.md describes Next.js; package.json identifies Next 16, React 19, Tailwind, Supabase and Square. app/layout.tsx mounts Header, Footer, public chat and existing production repair measurement. components/Header.tsx and lib/site.ts are navigation and business fact sources; app/globals.css is source of brand tokens. Do not change those in this phase.
- Branding: name PixelNation; current tagline Advanced Tech Repair Specialists remains the service tagline. Existing tokens: background #041427, panels #0a2342, foreground #ffffff, muted #bfd6e8, border #b8860b, gold #f4c542, cyan #38ddf8; Geist/Geist Mono on web. Reuse authorized existing logo. "PixelNation Media" is an internal descriptor, not a replacement mark. On 9:16 video reserve platform UI margins, caption high contrast, no more than two lines of caption at once, keep brand mark legible but secondary to evidence. Use first-person plural, practical plain language and honest outcomes.
- Existing reporting: components/RepairMeasurement.tsx, lib/repair-visit.ts and lib/repair-attribution.ts provide first-touch measurement, 30-minute visit, campaign/source parsing, event dedupe, GPC/DNT/opt-out. PROJECT_FRIDAY.md records prior isolated and live verification; this phase does not rerun those tests. RepairForge owner report /reports/pixelnation builds links and reports verified conversion and net payment. Keep public campaign labels anonymous. Never attach customer IDs, email, phone, private URL, or raw referrer.
- Existing trust workflow: docs/customer-trust.md requires written customer permission, actual completion, redaction and owner approval before publish; use existing blog editor for separately approved images, withdraw consented cases if revoked. docs/ai-search-authority.md requires evidence-backed answers, not fabricated rankings or evidence. Existing approval gates remain.
- Buffer is the distribution system; native studio analytics remain authoritative for platform-specific performance. Use the private calendar and current queue; never schedule from an old snapshot. Do not broadcast across accounts or automatically add slots. Whatnot is native live selling; Most Wanted Studio remains the existing buying/request workflow. The private operations brief holds actual queue, business targets, event and inventory approval gates, and is not public repository content.
- In the website source, standard hours currently show Saturday 3–10 PM and Sunday closed. Announced/trial event hours may differ. Confirm with the owner and authoritative public event listing before promoting; do not change hours based on draft material. Pricing, availability and event terms must be verified immediately before publish.
 
## Programming guides

Each episode has a concept ID, series, source/rights record, an owner, a clean master, native caption/title, a single CTA, destination and performance observation. Use original footage/commentary, not unlicensed creative reconstructions. No assumption that owning a cartridge/card or receiving a database image reference grants broadcast or commercial artwork rights.

### US — Ultimate Showdown
- Audience / purpose: Gaming/anime fans; discovery.
- Format: 30–45s original tabletop/whiteboard matchup or commentary; one rule, two arguments, verdict, audience vote. Create original visuals; no reconstructed game/anime scenes, assets or protected music.
- Hook: Which ability actually decides this matchup?
- CTA: Vote and suggest the next matchup.
- Distribution: YouTube Shorts, TikTok (only where relevant and supported).
- Success measure: Median 7-day views; stayed-to-watch; comments/1K views.
- Approval: Original stat-card graphics, narrator, defensible assumptions; label fiction/opinion.

### RF — Repair Files
- Audience / purpose: Device owners; qualified repair demand.
- Format: 20–60s symptom → safe diagnosis → evidence → tested result; show only a cleared bench or staged demo. Never suggest every similar symptom has the same fault.
- Hook: No display does not always mean a bad screen.
- CTA: Start a local repair or approved mail-in request.
- Distribution: YouTube Shorts, TikTok, Facebook, GBP (only where relevant and supported).
- Success measure: Verified inquiries, confirmed tickets, net paid repair revenue.
- Approval: Consent, redaction, actual test outcome; use /start-repair or /mail-in-repair.

### DM — Daily Mana Drop
- Audience / purpose: Magic collectors/players; Whatnot demand.
- Format: 15–40s own card photo or approved show footage; explain printing/condition and one gameplay or collecting detail; invite next show.
- Hook: Here's why this land keeps showing up in binders.
- CTA: Follow our verified Whatnot profile or ask what to hunt.
- Distribution: YouTube Shorts, TikTok, Facebook (only where relevant and supported).
- Success measure: Show follows, request count, attributed orders.
- Approval: Verify exact printing, sold prices separately from asking prices; show schedule only when confirmed.

### CH — Card Hunters
- Audience / purpose: Collectors; purchases and sales.
- Format: 20–45s collection reveal, sorting process, favorite verified find, lesson; avoid seller identities and values without permission.
- Hook: The best find was not the obvious card.
- CTA: Bring your collection for evaluation.
- Distribution: YouTube Shorts, TikTok, Facebook (only where relevant and supported).
- Success measure: Collection inquiries, verified purchases, margin.
- Approval: Actual owned inventory; don't exaggerate values or condition.

### PL — Inside the Print Lab
- Audience / purpose: Makers/gamers; print orders.
- Format: 15–45s idea → slicing/printing → reveal → fit/function check. Capture own print, demonstrate real limitations.
- Hook: Can this deck box hold a double-sleeved deck?
- CTA: Request a custom print at /3d-printing.
- Distribution: YouTube Shorts, TikTok, Facebook, GBP (only where relevant and supported).
- Success measure: Quote requests, fulfilled print orders, margin.
- Approval: Document model license for commercial use; verify material/fit/availability.

### RW — PixelNation Rewind
- Audience / purpose: Retro/nostalgia fans; reach.
- Format: 15–45s original commentary, physical hardware or authorized footage; prompt a memory or quiz, reveal the answer.
- Hook: What was the first console you saved up for?
- CTA: Name your favorite; follow for another memory.
- Distribution: YouTube Shorts, TikTok, Facebook (only where relevant and supported).
- Success measure: Median 7-day views, subscriber conversion.
- Approval: Do not repost cutscenes, game music or unlicensed compilations; use original footage with rights review.

### AC — PixelNation Academy
- Audience / purpose: Hobbyists and technicians; training demand.
- Format: 30–60s one safe skill, demo on practice board, common mistake, takeaway; long form only when useful.
- Hook: Why do we inspect before swapping parts?
- CTA: See verified course dates at /training-courses.
- Distribution: YouTube Shorts, TikTok, Facebook, GBP (only where relevant and supported).
- Success measure: Qualified enrollment inquiries and paid reservations.
- Approval: Confirm prerequisites, price, class availability; no hazardous DIY.

### MW — PixelNation Most Wanted
- Audience / purpose: Collectors with inventory; acquisition.
- Format: 15–30s highlight actual demand and verified offer; show exact card/printing, remaining quantity, cap and terms when approved.
- Hook: Collectors, we're on the hunt for this printing.
- CTA: Message us or bring a collection; confirm offer before travel.
- Distribution: Facebook, TikTok, YouTube Shorts (only where relevant and supported).
- Success measure: Unique qualified requests, fill rate, gross margin.
- Approval: Reuse existing Most Wanted Studio; private handle/export never shown; verify price, stock, cash/credit limits.

### IP — Inside PixelNation
- Audience / purpose: Local community; loyalty.
- Format: 15–45s actual shop improvement, work-in-progress or event recap; show team only with consent, ask audience for input.
- Hook: Here's what we're changing on the sales floor.
- CTA: Visit during confirmed hours or tell us what to improve.
- Distribution: Facebook, TikTok, YouTube Shorts, GBP (only where relevant and supported).
- Success measure: Local comments, directions clicks, surveyed visits.
- Approval: Check hours, inventory and event facts; never disclose security, screens, customers or minors.

### PF — Road to PixelFest
- Audience / purpose: Regional fans, vendors and sponsors; event demand.
- Format: 20–45s confirmed milestone or educational planning story; explicitly label proposals; owner approval for announcements.
- Hook: What makes a great convention vendor floor?
- CTA: Follow the official Midwest PixelFest site for confirmed updates.
- Distribution: Facebook, TikTok, YouTube Shorts (only where relevant and supported).
- Success measure: Qualified vendor/sponsor inquiries, ticket clicks, verified net sales.
- Approval: No guest announcements until agreement and release approval; never disclose negotiations or private correspondence.

## Editorial and rights policy

- Give viewers a useful fact, original entertainment, meaningful community story or evidence; skip filler. Suggested mix: 50% entertainment, 30% education, 20% community/commercial; test and adjust without excessive selling. No misleading thumbnails, fabricated reviews, fictitious case results, fake scarcity or guaranteed income.
- Every claim must be traceable to actual footage/measurement, product record, confirmed page, or named source. Distinguish hypothetical battles and staged repairs from real results. Correct wrong facts promptly and record the correction; stop scheduled copies if affected.
- Only use our own/authorized material or documented public-domain/licensed assets. Confirm license scope covers commercial social, edits, all platforms, territory and term, especially game footage, cards, character art, clips, fonts, 3D models and sound. No protected songs, game soundtracks or copied media. Use silence, voiceover, or verified original/cleared audio. New AI outputs are not automatically licensed or original enough; disclose synthetic content as required, avoid misleading impressions, and apply substantial human scripting, commentary and verification. Do not treat one high-performing crossover as clearance or proof of monetizability.
- Written consent for customer cases; remove faces, usernames, serials, account screens, ticket QR codes, addresses, voices, minors and other PII unless expressly approved and necessary. Avoid public display of security procedures, keys and back-office data. Do not use customer data as a campaign identifier. Separate public export from private working files.
- Use one CTA; accurate titles, readable captions, clean audio, no watermark from another platform. Check price/stock/date at release. Giveaways, paid links, vendor/guest announcements and sponsorships require approved terms, disclosure and authorization before release. Moderate spam, abuse and private data; don't delete reasonable criticism. Reply helpfully, never argue, never promise an outcome.
- Store operations and paying customers come first. Capture footage only when safe and does not slow repair/customer handling. No paid subscriptions for this phase.

## Reusable production workflows

1. Capture: 3 short clips (problem, process, result) plus clean room tone or voiceover; 1080x1920 vertical 9:16, focus/lighting, stable framing, 1080p export. Keep clean master and original source separate. Default file naming: date_series_episode_slug_v01.mp4; aspect-specific exports suffix _short, _reel, _long. Photograph only after clearance.
2. Concept brief: series / audience / hook / evidence / 3-beat outline / CTA / destination / source rights / owner / recording time. Use a 0–3s hook, 3–20s evidence and 20–45s payoff; adapt to story length. No scripted outcome before test.
3. Edit: trim dead air, show relevant detail, write accurate captions and readable thumbnail/title. Test full playback on mobile with sound on/off, desktop crop, captions, spelling, audio license, pixelation/redaction, source ID, offer/date, link and CTA. Render one clean master; adapt title/caption per destination without watermarks or duplicated low-value reposts.
4. Approve: stages IDEA → SCRIPT → CAPTURED → EDITED → RIGHTS REVIEW → READY → SCHEDULED → PUBLISHED → MEASURED. BLOCKED if missing consent/license/fact or assets. Owner/editor checks price, evidence, needed disclosures, rights/privacy, destination, actual export. Record approver/date; only READY reaches Buffer. A scheduled record is not proof of rights or publication.
5. Distribute: compare channel, local Central time, content ID/asset hash and live Buffer schedule before writing. Preserve queued work; recheck actual published/error status. Adapt title and thumbnail for YouTube, concise hook for TikTok, community context for Facebook and local intent for GBP. Use only connected channels with appropriate formats; when a link isn't clickable use verified profile/description or website name. Reuse the same asset only when editorial fit and rights allow; never copy an earlier publication blindly. Long-form on YouTube: 5–10 minute explanation, chapter/context, distinct title and original evidence.
6. Repurpose: cleared repair → diagnostic short, result short if genuinely distinct, FAQ/blog answer, Facebook case summary, GBP local tip, long-form educational segment (no private data). Cleared Whatnot show → highlight + owned card close-up + anonymized request insight → Most Wanted purchasing workflow. Cleared print → time lapse + fit test + product listing; event → approved announcement + recap. Count unique masters separately from posts.
7. Measure: snapshot native analytics 24h and seven days after publishing, compare like formats and durations per channel, capture sources/metric period, record unknown as blank. On weekly review use median views/retention, audience conversion, verified qualified leads and net revenue. Change one variable per test; run at least five comparable episodes before scaling, unless rights or quality concerns require immediate stop. Avoid ranking videos solely by raw views.
8. Free operating rhythm: Monday plan and capture, batch edit in two sessions, daily 10-minute queue/reply check, weekly review. Pre-capture during real operations; pause new slots during classes, holidays, urgent repairs or inventory work. At least 3 days of approved evergreen reserve; no rush to fill a slot if it compromises standards. Reuse native scheduling and existing Buffer. No new accounts, automation or system changes in 1A.

### Reusable text templates

- Short: `[Hook/question] → [verified detail or evidence] → [payoff] → [one CTA]`.
- Repair case: `[Symptom]. Here's what we found after testing: [observed result]. [Verified next step]. [Local or mail-in CTA].`
- Collectibles: `[Exact printing/condition]. [Why it matters]. [Confirmed inventory/offer or question].`
- Print: `[Problem solved]. [Material and demonstrated fit]. [Request a quote].`
- Event: `[Confirmed event] · [date/time Central] · [verified location/fee/prerequisites] · [link].`
- Long form: `Cold open → what we'll learn → context → steps/evidence → limitations → next action.`

## Measurement contract

- Unique master: count each original export/story ID once (not each platform upload). Publishing adherence = approved posts published in defined slots / planned approved slots, report held slots and failed posts separately; do not game the denominator by silently deleting missed rows.
- Channel views and retention: native analytics, per-platform definitions and fixed 24h / 7d windows; do not add "unique viewers" across platforms. YouTube average percentage viewed and stayed-to-watch are distinct. Subscriber conversion = net subscribers gained / views for matching period × 1,000; record net subs separately. Report median of comparable episodes.
- Revenue: existing RepairForge link builder and owner reports; supported utm_source values facebook, youtube_shorts, youtube, tiktok, google_business_profile. Use utm_medium=social (or shorts for YouTube Shorts) and a public campaign slug like media-repair-files-jan27. Campaign slugs lowercase, begin letter, max 40 chars; avoid rf-/pn-, six consecutive digits or reserved ai-ref/ai-tag. Example https://www.pixelnation.co/mail-in-repair?utm_source=youtube_shorts&utm_medium=social&utm_campaign=media-repair-files-jan27 . First-touch, not causal proof; respect GPC/DNT/opt-out. Only actual confirmed tickets and net payments after refunds count; don't infer repairs from clicks. Other sales, event inquiries and Whatnot tracked manually where native sources support them; avoid double attribution, disclose unknown. No new tracking pixels.
- KPI reviews: queue health and scheduled/published/error daily; 24h and seven-day post metrics; weekly platform subs, views, retention and new lead/revenue trends; monthly performance and content time/cost. Baselines, numerical goals and future publication details in the private Phase 1A operations plan. Do not pretend analytics were verified from a connected platform merely because scheduling is connected.
- Phase 1B acceptance (not started): inventory owner/admin surfaces and reuse them, avoid a parallel scheduling app, private role-gated access, no secrets in public source, idempotent schedule imports, user-approved write gates, working mobile/desktop, privacy and existing site/RepairForge regression checks. Keep Buffer the publishing source of truth and the existing RepairForge report the repair revenue source of truth; Jarvis integration is later and must be verified independently.

## Phase boundary

This phase contains process/strategy documents and a private January calendar, not media production, publication, a new dashboard, attribution implementation or provider activation. Existing queues, application files, deployment settings and billing remain intact. See PROJECT_FRIDAY.md for verification and follow-up.
