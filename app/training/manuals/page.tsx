import Link from "next/link";
import { AcademyGuide } from "@/components/training/AcademyGuide";
import { createPageMetadata } from "@/lib/seo/metadata";
import { manuals } from "@/lib/academy/manuals/catalog";
import { buyerId, purchase } from "@/lib/academy/manuals/orders";
import { settings } from "@/lib/academy/manuals/square";
import { Delivery } from "./Delivery";

export const dynamic = "force-dynamic";
const path = "/training/manuals";
export const metadata = createPageMetadata({path,title:"Repair Academy training manuals",description:"Printable console diagnosis and repair pricing manuals with worked cases and practice worksheets."});
const button = "block w-full rounded-xl bg-accent px-4 py-3 text-center font-bold text-background hover:bg-accent-hover";

export default async function Store({searchParams}:{searchParams:Promise<{returning?:string}>}) {
  const {returning} = await searchParams;
  const config = settings();
  const buyer = config ? await buyerId().catch(()=>undefined) : undefined;
  const cards = await Promise.all(manuals.map(async item => {
    const {status} = buyer ? await purchase(buyer,item).catch(()=>({status:"review"})) : {status:"new"};
    const api = "/api/academy/manuals?sku=" + item.sku;
    const paid = status === "paid";
    const back = returning === item.sku;
    return <section key={item.sku} className="flex flex-col overflow-hidden rounded-2xl border border-card-border bg-card">
      <div className="border-b border-card-border bg-gradient-to-br from-background to-accent-secondary-muted p-7">
        <p className="text-xs font-bold uppercase tracking-widest text-accent-secondary">{item.category} · Vol. 01</p>
        <h2 className="my-4 text-3xl font-bold">{item.title}</h2>
        <p className="font-mono text-lg">{paid ? "In your library" : "$"+(item.cents/100).toFixed(2)}</p>
      </div>
      <div className="flex flex-1 flex-col p-7">
        <p className="leading-relaxed">{item.intro}</p>
        <ol className="my-6 flex-1 list-decimal space-y-2 pl-5 text-muted">{item.topics.map(t=><li key={t}>{t}</li>)}</ol>
        {!config ? <p className="font-bold">Coming soon · Checkout disabled</p>
          : !buyer ? <Link className={button} href="/login?next=%2Ftraining%2Fmanuals">Sign in to buy or download</Link>
          : paid ? <a className={button} href={api} download>Download manual ↓</a>
          : status === "review" ? <p>We couldn’t verify this purchase. Contact support before paying again.</p>
          : back || status === "pending" ? <a className="underline" href={path}>Refresh purchase status</a>
          : <form method="post" action={api}><button className={button}>{status === "open" ? "Resume Square checkout" : "Buy with Square"}</button></form>}
        {back && buyer && <Delivery sku={item.sku} ready={paid}/>}
      </div>
    </section>;
  }));
  return <AcademyGuide path={path} title="Training manuals" intro="Five short chapters and a printable worksheet in each edition. Open the downloaded HTML file offline or print it to PDF.">
    {!config && <p className="font-semibold">Store preview · Proposed prices only. Purchases are closed.</p>}
    {config?.environment === "sandbox" && <p>Square sandbox · Test purchases only</p>}
    <div className="grid gap-6 md:grid-cols-2">{cards}</div>
    <section className="max-w-3xl space-y-3"><h2 className="text-xl font-bold">How delivery works</h2>
      <p>Sign in before checkout. Once we verify your payment, the file downloads when you return from Square. Come back to this page with the same account to download again.</p>
      <p>For help with a purchase or refund, email support@pixelnation.co with your Square receipt reference. Leave out card details.</p>
      <Link href="/training/downloads" className="inline-block font-semibold underline">Try the free worksheets first →</Link>
    </section>
  </AcademyGuide>;
}
