import { redirect } from "next/navigation";
import { AuthError } from "@/lib/communities/auth";
import { requirePrintAdmin } from "@/lib/print-lab/auth";
import { getCatalog } from "@/lib/print-lab/product-store";
import { getStock } from "@/lib/print-lab/store";
import { demoStock, example } from "@/lib/print-lab/costs";
import { template, type Data } from "@/lib/print-lab/products";
import { ProductDesk } from "@/components/printing/ProductDesk";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Print Lab products",
  robots: { index: false, follow: false },
};
export default async function Page() {
  try {
    await requirePrintAdmin();
  } catch (e) {
    if (e instanceof AuthError && e.reason === "unauthenticated")
      redirect("/login?next=%2Fadmin%2Fprint-lab%2Fproducts");
    return (
      <h1 className="mx-auto max-w-xl px-5 py-16 text-2xl">
        Print Lab administrator access required
      </h1>
    );
  }
  const preview = process.env.VERCEL_ENV !== "production";
  const initial: Data | null = preview
    ? {
        rows: [0, 9, 11].map((i, k) => ({
          id: crypto.randomUUID(),
          version: 1,
          units: [4, 1, 0][k],
          product: {
            ...template(i),
            sku: "DEMO-00" + (k + 1),
            price: [2999, 1299, 2499][k],
            costs: { ...example, grams: [120, 40, 90][k], hours: [3, 1, 2][k] },
            mode: k === 2 ? "Made to order" : "Both",
          },
        })),
        moves: [],
      }
    : await getCatalog().catch(() => null);
  if (!initial)
    return (
      <p className="p-10">
        Product data unavailable. Check database setup and reload before
        updating inventory.
      </p>
    );
  const spools = preview
    ? demoStock.spools
    : ((await getStock().catch(() => null))?.spools ?? []);
  return <ProductDesk initial={initial} preview={preview} spools={spools} />;
}
