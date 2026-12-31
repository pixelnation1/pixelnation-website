import Link from "next/link";
import { requirePrintAdmin } from "@/lib/print-lab/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { notFound } from "next/navigation";
import Controls from "./Controls";
import { ref, dollars } from "@/lib/inventor/catalog";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Inventor inquiries",
  robots: { index: false, follow: false },
};
export default async function Queue() {
  try {
    await requirePrintAdmin();
  } catch {
    notFound();
  }
  if (process.env.VERCEL_ENV !== "production")
    return <p>Production queue unavailable in preview.</p>;
  const { data, error } = await createSupabaseAdminClient()
    .from("inventor_inquiries")
    .select(
      "id,customer,email,kind,purpose,qty,nda,window_ct,disclosure,notified,updated_at,stage,path,floor_cents,model_supplied",
    )
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false })
    .limit(200);
  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-10">
      <Link className="text-accent" href="/admin/print-lab">
        ← Print Lab
      </Link>
      <h1 className="text-3xl font-bold">Inventor Lab inquiries</h1>
      <p>
        Latest 200 · Central time. Confirm only after checking availability.
        Changes appear in customer tracking. Email the customer separately. No
        production, e-signing or deposits. Honor private review requests before
        collecting details.
      </p>
      {error
        ? "Queue unavailable. Refresh before proceeding."
        : !data?.length
          ? "No current inquiries."
          : data.map((x) => (
              <section
                className="space-y-2 rounded-xl border border-white/20 bg-card p-5 wrap-anywhere"
                key={x.id + x.updated_at}
              >
                <h2 className="text-xl font-bold">
                  {ref(x.id)} · {x.customer} · {x.stage}
                </h2>
                <a
                  className="text-accent underline"
                  href={
                    "mailto:" +
                    encodeURIComponent(x.email) +
                    "?subject=" +
                    encodeURIComponent("PixelNation introduction " + ref(x.id))
                  }
                >
                  {x.email}
                </a>
                <p>
                  {x.path} · {x.kind} × {x.qty} · {x.purpose} ·{" "}
                  {x.floor_cents
                    ? "From " + dollars(x.floor_cents)
                    : "Custom review"}
                </p>
                <p>
                  {x.window_ct || "Arrange by email"} · {x.disclosure} ·{" "}
                  {x.notified
                    ? "Staff alert accepted"
                    : "Staff alert unconfirmed"}
                </p>
                {x.nda && <b>Private review only. NDA pending.</b>}
                <Controls
                  id={x.id}
                  updated={x.updated_at}
                  slot={!!x.window_ct}
                  model={x.model_supplied}
                  closed={x.stage === "Closed"}
                />
              </section>
            ))}
    </div>
  );
}
