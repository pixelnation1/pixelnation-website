import { wholesaleAdmin } from "./access";
import Link from "next/link";
import { requireUserForPage } from "@/lib/communities/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { SITE } from "@/lib/site";
import { choices, type Stage } from "../workflow";
import { save } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Wholesale repair desk",
  robots: { index: false, follow: false },
};
const panel = "space-y-4 rounded-2xl border border-white/15 bg-card p-6";
const button =
  "cursor-pointer rounded-lg bg-accent px-4 py-2 font-bold text-background hover:bg-accent-hover";
const input =
  "mt-1 block w-full rounded-lg border border-white/30 bg-background p-3 text-white";
const messages: Record<string, string> = {
  badLabel: "Use a carrier PDF up to 600 KB and a valid tracking number.",
  saved: "Changes saved.",
  submitted: "Ticket received. Wait for instructions before shipping.",
  invalid:
    "Check your entries and try again. Use a verified email and a 10-digit phone number.",
  duplicate:
    "Your shop already used that ticket reference. Check your repair list.",
  failed:
    "Unable to save. Refresh to check the current status before retrying.",
  unsynced:
    "RepairForge did not confirm receipt. Check RepairForge before retrying.",
};
function Application({ email }: { email?: string }) {
  return (
    <form action={save} className={panel}>
      <h2 className="text-xl font-bold">Apply for wholesale access</h2>
      <p className="text-muted">
        Use your business account. We’ll contact your shop at {email}.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {Object.entries({
          shop: "Shop name",
          location: "City and state",
          contact: "Contact name",
          phone: "Shop phone",
        }).map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              className={input}
              name={key}
              type={key === "phone" ? "tel" : "text"}
              required
              minLength={2}
              maxLength={100}
            />
          </label>
        ))}
      </div>
      <button name="action" value="apply" className={button}>
        Submit application
      </button>
    </form>
  );
}
function Intake() {
  return (
    <details className={panel}>
      <summary className="cursor-pointer text-xl font-bold text-accent">
        Submit a repair
      </summary>
      <form action={save} className="grid gap-4">
        <p className="text-muted">
          Use your shop ticket number. Leave out customer names, passwords and
          unlock codes. Wait for instructions before shipping.
        </p>
        <label>
          Shop ticket reference
          <input name="reference" className={input} required maxLength={40} />
        </label>
        <label>
          Device make and model
          <input name="model" className={input} required maxLength={100} />
        </label>
        <label>
          Symptoms and tests performed
          <textarea
            className={input}
            rows={3}
            name="symptoms"
            required
            minLength={5}
            maxLength={800}
          />
        </label>
        <label>
          <input type="checkbox" required name="authorized" value="yes" /> My
          shop has permission to submit this device for diagnosis.
        </label>
        <button className={button} name="action" value="submit">
          Request diagnosis
        </button>
      </form>
    </details>
  );
}

export default async function Portal({
  searchParams,
}: {
  searchParams: Promise<{ result?: string; p?: string }>;
}) {
  const { user, profile } = await requireUserForPage("/wholesale/portal");
  if (profile.accountStatus !== "active")
    return <p className="p-10">Account unavailable.</p>;
  const admin = await wholesaleAdmin(user.id, profile.appRole);
  const db = createSupabaseAdminClient();
  const { result, p } = await searchParams;
  const page = /^[1-9]\d{0,4}$/.test(p ?? "") ? Number(p) : 1;
  const start = (page - 1) * 25;
  const shops = db
    .from("wholesale_shops")
    .select("*")
    .order("created_at", { ascending: false });
  const { data, error } = await (admin ? shops : shops.eq("owner_id", user.id));
  const mine = admin ? null : data?.[0];
  const jobs = db
    .from("wholesale_jobs")
    .select("*,wholesale_labels(tracking)")
    .order("updated_at", { ascending: false })
    .order("id")
    .range(start, start + 25);
  const list = admin
    ? await jobs
    : mine?.status === "approved"
      ? await jobs.eq("owner_id", user.id)
      : { data: [], error: null };
  if (error || list.error)
    return (
      <p className="p-10">
        Wholesale desk unavailable. Call {SITE.phone} for help.
      </p>
    );
  return (
    <section className="mx-auto max-w-4xl space-y-6 px-5 py-12 [overflow-wrap:anywhere]">
      <Link href="/wholesale" className="text-accent-secondary">
        ← Wholesale board repair
      </Link>
      <h1 className="text-4xl font-black">
        {admin ? "Wholesale desk" : (mine?.shop ?? "Shop application")}
      </h1>
      {result && Object.hasOwn(messages, result) && (
        <p role="status" className="rounded-lg bg-white/10 p-4">
          {messages[result]}
        </p>
      )}
      {admin ? (
        <details open className={panel}>
          <summary className="cursor-pointer font-bold">
            Partner shops ({data?.length})
          </summary>
          {data?.map((s) => (
            <div key={s.owner_id} className="border-t border-white/15 pt-3">
              <strong>{s.shop}</strong> · {s.location} · {s.status}
              <p className="text-muted">
                {s.contact} · {s.email} · {s.phone}
              </p>
              {s.status === "pending" && (
                <form action={save} className="mt-3 flex gap-4">
                  <input type="hidden" name="action" value="review" />
                  <input type="hidden" name="owner" value={s.owner_id} />
                  <button name="status" value="approved" className={button}>
                    Approve shop
                  </button>
                  <button name="status" value="declined" className="underline">
                    Decline
                  </button>
                </form>
              )}
            </div>
          ))}
        </details>
      ) : !mine ? (
        <Application email={user.email} />
      ) : mine.status === "approved" ? (
        <Intake />
      ) : (
        <p className={panel}>
          Application {mine.status}. Questions? Call {SITE.phone}.
        </p>
      )}
      {(admin || mine?.status === "approved") && (
        <>
          <h2 className="text-2xl font-bold">Repair tickets</h2>
          {!list.data?.length && <p>No repairs on this page.</p>}
          {list.data?.slice(0, 25).map((job) => {
            const stage = job.stage as Stage;
            const moves = choices(stage, admin);
            return (
              <article className={panel} key={job.id}>
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="text-xl font-bold">
                    {job.model} · #{job.reference}
                  </h3>
                  <strong className="text-accent-secondary">{stage}</strong>
                </div>
                <p className="text-muted">
                  {admin &&
                    data?.find((s) => s.owner_id === job.owner_id)?.shop}{" "}
                  · Updated{" "}
                  {new Date(job.updated_at).toLocaleString("en-US", {
                    timeZone: "America/Chicago",
                  })}{" "}
                  CT
                </p>
                <p className="whitespace-pre-wrap">{job.symptoms}</p>
                <div className="flex flex-wrap gap-4 text-accent-secondary">
                  <Link
                    className="underline"
                    href={"/wholesale/portal/" + job.id}
                  >
                    Print packing slip
                  </Link>
                  {stage === "Submitted" && job.wholesale_labels?.tracking && (
                    <a
                      className="underline"
                      href={"/wholesale/portal/" + job.id + "/label"}
                    >
                      Download prepaid label · {job.wholesale_labels.tracking}
                    </a>
                  )}
                </div>
                {admin && stage === "Submitted" && (
                  <details>
                    <summary className="cursor-pointer">
                      Manage inbound shipping label
                    </summary>
                    <form action={save} className="mt-4 grid gap-3">
                      <input type="hidden" name="id" value={job.id} />
                      <input type="hidden" name="owner" value={job.owner_id} />
                      <label>
                        Tracking number
                        <input
                          className={input}
                          name="tracking"
                          required
                          maxLength={50}
                        />
                      </label>
                      <label>
                        Prepaid carrier PDF (600 KB max)
                        <input
                          className={input}
                          type="file"
                          name="pdf"
                          accept="application/pdf"
                          required
                        />
                      </label>
                      <button className={button} name="action" value="label">
                        Share label with shop
                      </button>
                      {job.wholesale_labels?.tracking && (
                        <button
                          formNoValidate
                          name="action"
                          value="removeLabel"
                        >
                          Remove shared label
                        </button>
                      )}
                    </form>
                  </details>
                )}
                {job.note && <p>Lab note · {job.note}</p>}
                {job.cents && (
                  <p className="text-xl font-bold text-accent">
                    Quote · ${(job.cents / 100).toFixed(2)}
                  </p>
                )}
                <form action={save} className="space-y-3">
                  <input type="hidden" name="id" value={job.id} />
                  <input type="hidden" name="owner" value={job.owner_id} />
                  <input type="hidden" name="from" value={stage} />
                  {admin && !job.synced && (
                    <button
                      className="text-amber-200 underline"
                      name="retry"
                      value="retry"
                      formNoValidate
                    >
                      RepairForge unconfirmed · Retry sync
                    </button>
                  )}
                  {moves.length > 0 && (
                    <>
                      <input type="hidden" name="action" value="move" />
                      {admin && (
                        <label className="block">
                          Partner-visible update
                          <input
                            name="note"
                            className={input}
                            maxLength={300}
                            defaultValue={job.note ?? ""}
                          />
                        </label>
                      )}
                      {stage === "Diagnosing" && (
                        <label className="block">
                          Wholesale quote in USD (required to send quote)
                          <input
                            name="price"
                            className={input}
                            inputMode="decimal"
                          />
                        </label>
                      )}
                      <div className="flex flex-wrap gap-3">
                        {moves.map((m) => (
                          <button
                            key={m}
                            name="stage"
                            value={m}
                            className={button}
                          >
                            {m === "Quoted"
                              ? "Send quote"
                              : m === "Approved"
                                ? "Approve quote"
                                : m === "Declined"
                                  ? "Decline quote"
                                  : "Mark " + m.toLowerCase()}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </form>
              </article>
            );
          })}
          <nav className="flex gap-5 underline">
            {page > 1 && <Link href={"?p=" + (page - 1)}>Newer tickets</Link>}
            {(list.data?.length ?? 0) > 25 && (
              <Link href={"?p=" + (page + 1)}>Older tickets</Link>
            )}
          </nav>
        </>
      )}
    </section>
  );
}
