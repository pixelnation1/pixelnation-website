import { redirect } from "next/navigation";
import { AuthError } from "@/lib/communities/auth";
import { requirePrintAdmin } from "@/lib/print-lab/auth";
import { getPrintJobs, getStock } from "@/lib/print-lab/store";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { demoStock, example } from "@/lib/print-lab/costs";
import { blankJob, type Job } from "@/lib/print-lab/jobs";
import { Production } from "@/components/printing/Production";
import type { Run, Ticket } from "@/lib/print-lab/production";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Print production",
  robots: { index: false, follow: false },
};
export default async function Page() {
  try {
    await requirePrintAdmin();
  } catch (e) {
    if (e instanceof AuthError && e.reason === "unauthenticated")
      redirect("/login?next=%2Fadmin%2Fprint-lab%2Fproduction");
    return <h1>Print Lab administrator access required</h1>;
  }
  const preview = process.env.VERCEL_ENV !== "production";
  const now = Date.now();
  if (preview) {
    const jobs: Job[] = ["Deck box", "Counter stands"].map((title, i) => ({
      ...blankJob(),
      id: crypto.randomUUID(),
      version: 1,
      title,
      stage: i ? "Queued" : "Printing",
      printer: i ? "Printer 2" : "Kobra X",
      costs: example,
    }));
    return (
      <Production
        preview
        now={now}
        jobs={jobs}
        spools={demoStock.spools}
        runs={[]}
        orders={[
          {
            order_id: "Demo123",
            state: "paid",
            items: "2 × life counter",
            job_id: null,
          },
        ]}
        starts={{ [jobs[0].id]: now - 1800000 }}
      />
    );
  }
  try {
    const db = createSupabaseAdminClient();
    const [jobs, stock, history, orders, runs] = await Promise.all([
      getPrintJobs(),
      getStock(),
      db
        .from("print_lab_history")
        .select("job_id,changed_at,stage,printer")
        .order("changed_at", { ascending: false })
        .limit(1000),
      db
        .from("print_fulfillment")
        .select("order_id,items,state,job_id")
        .in("state", ["paid", "review"])
        .order("paid_at")
        .limit(1000),
      db
        .from("print_runs")
        .select(
          "job_id,printer,minutes,grams,failed,reason,material,expenses,revenue",
        )
        .order("recorded", { ascending: false })
        .limit(1000),
    ]);
    if (history.error || orders.error || runs.error) throw Error();
    const starts: Record<string, number> = {};
    for (const j of jobs.filter((j) => j.stage === "Printing")) {
      for (const h of history.data) {
        if (h.job_id !== j.id) continue;
        if (h.stage !== "Printing" || h.printer !== j.printer) break;
        starts[j.id] = Date.parse(h.changed_at);
      }
    }
    return (
      <Production
        preview={false}
        now={now}
        jobs={jobs.map(
          ({ id, title, printer, stage, version, costs, quantity }) => ({
            id,
            title,
            printer,
            stage,
            version,
            costs,
            quantity,
          }),
        )}
        spools={stock.spools}
        runs={runs.data as Run[]}
        orders={orders.data as Ticket[]}
        starts={starts}
      />
    );
  } catch {
    return (
      <p className="p-10">
        Production unavailable. Check migrations and reload.
      </p>
    );
  }
}
