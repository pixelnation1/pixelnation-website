import Link from "next/link";
import { SITE } from "@/lib/site";
import Print from "./print";
import { readJob } from "./read";
export const metadata = {
  title: "Packing slip",
  robots: { index: false, follow: false },
};
export default async function Slip({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const job = await readJob((await params).id);
  return (
    <section className="mx-auto max-w-3xl p-6">
      <style>
        {
          "@media print { body > :not(main), main > :not(section) {display:none!important} body {background:white!important} }"
        }
      </style>
      <div className="mb-6 flex items-center justify-between print:hidden">
        <Link href="/wholesale/portal">← Tickets</Link>
        <Print />
      </div>
      <article className="space-y-6 bg-white p-8 text-black [overflow-wrap:anywhere]">
        <p className="font-mono uppercase tracking-widest">
          PixelNation · Wholesale repair
        </p>
        <h1 className="text-3xl font-black">Packing slip · #{job.reference}</h1>
        <p>
          {job.shop.shop} · {job.shop.location}
        </p>
        <div className="border-y py-5">
          <h2 className="text-xl font-bold">{job.model}</h2>
          <p className="mt-3 whitespace-pre-wrap">{job.symptoms}</p>
        </div>
        <p>Included accessories __________________________________</p>
        <p>Bench intake · Date ____________ Initials ____________</p>
        <p className="font-mono text-xs">{job.id}</p>
        <p className="border-t pt-4">
          Place this slip inside the package. Wait for shipping instructions
          before sending hardware. This slip does not provide postage.
        </p>
        <p>PixelNation · {SITE.phone}</p>
      </article>
    </section>
  );
}
