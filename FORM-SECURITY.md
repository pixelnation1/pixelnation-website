# PixelNation contact-form protection

This change covers the shared `/api/contact` endpoint (general, repair, appliance, mobile software, print, training, partner, mail-in, TechLab). The separate legacy trade and discount endpoints are not changed.

## Operations
- The Supabase migration creates the restricted `pn_contact_review` and `pn_contact_rate` tables. Existing production service-role configuration is reused; never put a service token in a public environment variable.
- Visit the PixelNation Website project's Table Editor and open `pn_contact_review`, sorted by received_at descending. Only a project administrator or server service role can access the evidence. A flagged message is kept for manual review, not sent into HQX, AI drafting, email, or RepairForge. Review regularly; legitimate requests can be followed up manually. Do not treat an IP or submitted contact detail as proof of identity.
- Optional secret Vercel server environment variable `PN_FORM_REVIEW_EMAILS` is a comma-separated list of exact submitted email addresses. Do not commit identifiers to the public repository. Review rather than silently delete.
- Review entries contain personal data. Restrict access, export evidence only for legitimate purposes, retain any records needed for a safety incident or legal hold, and delete other entries once no longer needed (recommend review at 90 days). Rate counters use a keyed network identifier and expire after inactivity.
- Rate control is eight valid attempts per network address per ten minutes across Vercel instances. A limited user gets a retry message; shared database failures fall back to best-effort per-instance rate control. If review storage fails, flagged requests get 503 rather than going to normal delivery or pretending evidence was saved.
- This is not a CAPTCHA and cannot identify a person or prevent all harassment. Vercel firewall access and managed challenge configuration must be verified separately. Direct email and other websites are out of scope.
- Preview requests cannot write to production delivery or review systems. Mobile software preview retains its simulated quote mapping.

## Rollout
Database migration was applied independently of production traffic. Deploy the branch preview, check the website's server-only Supabase configuration, run the mocked regression checks, then promote only after approval. Do not submit live fake tickets or send test emails to real customers.
