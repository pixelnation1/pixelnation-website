# Repair Academy management — preview
The public Repair Academy is already live. This branch implements an authenticated, preview-only management workspace at /admin/academy. It uses the published catalog and six workstations, but all learner data is fictional and stays only in React memory. The page deliberately returns 404 in production. No database, invoices, messages, or payments are modified.

## Preview acceptance
- Visit the Vercel branch preview and sign in as an existing active PixelNation administrator. Members, staff without admin privileges, suspended users, and anonymous visitors must not see the workspace.
- Verify class dates and daily 9 AM–3 PM hours match the public course catalog.
- Add/edit a fictional enrollment; filter by class or stage; record a sample deposit; confirm a seat; cancel or waitlist.
- Confirm a bootcamp uses a seat in each paired session; the seventh confirmation is blocked.
- Confirm a deposit cannot reserve a seat once its full balance is due; upcoming classes cannot be marked completed.
- Reload to reset the sample data. No real learner information should be entered.

## Production work before launch
1. Add private enrollment and session allocation tables in the actual PixelNation database with explicit grants and RLS; keep separate from community and blog administration. Verify which administrators should be able to access student information. Use a database transaction and row locks or atomic capacity slots for confirmed seats across both bootcamp sessions. Maintain an audit trail; store money in integer cents.
2. Capture validated training enrollment requests from the existing contact flow as inquiries, idempotent by request ID. Backfill historical enrollment records only from verified records. Keep submitted requests distinct from confirmed seats.
3. Add server-side authorization and input validation for every mutation; avoid storing sensitive device information. Protect student information and implement retention policy.
4. Record Square invoice references, reconcile deposits and payments against actual provider results, and test webhook signature validation and duplicate events in a sandbox. Do not initiate charges from preview.
5. Add per-session attendance, completion documents and outbound reminders with administrator review; test database grants, capacity races and auth before production deployment.
