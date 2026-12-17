import { notFound } from "next/navigation";
import { IntakeReview } from "@/components/retail/IntakeReview";
import { searchCatalog } from "@/lib/retail/catalog-client";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {title:"Retail intake preview",robots:{index:false,follow:false}};

export default async function RetailIntakePreview() {
  // The preview is intentionally isolated; no real inventory/account access,
  // and never exposed on a production deployment.
  if (process.env.VERCEL_ENV !== "preview" && process.env.NODE_ENV !== "development") notFound();
  const catalog = await searchCatalog("Sol Ring");
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <p className="text-xs font-semibold tracking-widest text-accent-secondary uppercase">PixelNation retail · Phase 1 preview</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight">Inventory intake</h1>
      <p className="mt-2 max-w-2xl text-muted">Test the scanner import workflow separately from repairs and the live store. Nothing on this page is available for sale.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-white/15 bg-card/60 p-4">
          <p className="text-sm font-semibold">TCGKingdoms catalog</p>
          <p className={catalog.ok?"mt-1 text-emerald-200":"mt-1 text-amber-200"}>{catalog.ok?"API responding":"Catalog unavailable"}</p>
          <p className="mt-1 text-xs text-muted">{catalog.ok ? `Test search returned ${catalog.products.length} products; no stock was read.` : "No live catalog lookup possible yet. CSV review still works."}</p>
        </div>
        <div className="rounded-xl border border-white/15 bg-card/60 p-4">
          <p className="text-sm font-semibold">Inventory & Square checkout</p>
          <p className="mt-1 text-amber-200">Disabled</p>
          <p className="mt-1 text-xs text-muted">Private inventory storage and sandbox checkout come in later phases.</p>
        </div>
      </div>
      <div className="mt-6"><IntakeReview /></div>
    </div>
  );
}
