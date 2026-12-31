import Link from "next/link";
import Cancel from "./Cancel";
import Clear from "./Clear";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { reconcile, validRef } from "@/lib/commerce/orders";
import { money } from "@/lib/commerce/catalog";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "PixelNationTCG pickup",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default async function Receipt({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;
  if (!validRef(ref)) return <h1 className="p-12">Missing pickup reference</h1>;
  await reconcile(ref).catch(() => {});
  const { data } = await createSupabaseAdminClient()
    .from("tcg_orders")
    .select("total,tax,state")
    .eq("reference", ref)
    .maybeSingle();
  const paid = data && ["paid", "ready", "collected"].includes(data.state);
  return (
    <section className="mx-auto max-w-xl space-y-5 px-6 py-14">
      <h1 className="text-3xl font-bold">
        {paid
          ? "Payment confirmed"
          : data?.state === "expired"
            ? "Checkout closed"
            : data?.state === "refunded"
              ? "Payment refunded"
              : "Payment not confirmed"}
      </h1>
      {paid ? (
        <>
          <Clear reference={ref} />
          <p>
            {money(data.total)} paid, including {money(data.tax)} tax. Pickup at
            22 E. 5th Ave, Emporia.
          </p>
          <p>
            {data.state === "ready"
              ? "Ready for pickup. Bring your Square receipt."
              : data.state === "collected"
                ? "Picked up."
                : "Wait for the shop to confirm your pickup before visiting."}
          </p>
        </>
      ) : (
        <p>
          If you submitted payment, check your receipt or call before paying
          again.{" "}
          <Link
            className="text-accent"
            href={"/tcg/confirmation?ref=" + ref}
            prefetch={false}
          >
            Check status
          </Link>
        </p>
      )}
      {data?.state === "pending" && <Cancel reference={ref} />}
      <p>
        Reference {ref.slice(0, 8)} ·{" "}
        <a href="tel:+16207797158">620-779-7158</a>
      </p>
      <Link href="/tcg" className="text-accent">
        Back to the shop →
      </Link>
    </section>
  );
}
