import Link from "next/link";
import { SITE } from "@/lib/site";
import { GOOGLE_MAPS_LINK } from "@/lib/contact-page";

const links = [["/trading-card-store-emporia-ks","Visit the store"],["/trading-cards","Card guide"],["/buy-sell-trade","Buy, sell & trade"],["/pokemon-cards-emporia-ks","Pokémon"],["/magic-the-gathering-emporia-ks","Magic"],["/sell-pokemon-cards","Sell Pokémon"],["/sell-magic-cards","Sell Magic"]];
const link = "inline-flex min-h-11 items-center font-bold text-accent-secondary hover:underline";
export function CardGuide({heading,intro,action,sections}:{
  heading: string;
  intro: string;
  action: [string,string];
  sections: [string,string,string,string][];
}) {
  return (
    <article className="mx-auto max-w-6xl px-4 pb-32 pt-8 text-white">
      <header className="relative isolate overflow-hidden rounded-3xl border border-teal-300/30 bg-gradient-to-br from-[#10052b] to-[#122849] p-6 sm:p-12">
        <div aria-hidden="true" className="absolute right-[7%] top-1/2 hidden h-48 w-32 -translate-y-1/2 lg:block">
          {["#a78bfa","#fb9287","#5eead4"].map((color,i) => (
            <span key={color} style={{color,transform:"rotate("+((i-1)*19)+"deg)"}} className="absolute inset-0 grid origin-bottom place-items-center rounded-xl border-4 bg-[#161636] text-6xl">✦</span>
          ))}
        </div>
        <div className="lg:w-2/3">
          <p className="text-sm font-semibold uppercase tracking-widest text-teal-300">PixelNation · Emporia, KS</p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">{heading}</h1>
          <p className="mt-5 text-lg leading-relaxed text-slate-200">{intro}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href={action[1]} className="inline-flex min-h-12 items-center rounded-xl bg-teal-300 px-5 font-bold text-slate-950 hover:bg-teal-200">{action[0]} →</Link>
            <a className={link} href={SITE.phoneHref}>Call {SITE.phone}</a>
          </div>
        </div>
      </header>
      <div className="my-6 grid gap-4 md:grid-cols-2">
        {sections.map(([title,body,label,href]) => (
          <section key={title} className="flex flex-col rounded-2xl border border-white/15 bg-card p-6">
            <h2 className="text-2xl font-bold">{title}</h2>
            <p className="mb-3 mt-2 grow leading-relaxed text-slate-300">{body}</p>
            <Link href={href} className={link}>{label} →</Link>
          </section>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 border-b border-white/15 pb-4">
        <a href={GOOGLE_MAPS_LINK} className={link}>22 E. 5th Ave, Emporia, KS 66801 ↗</a>
        <Link href="/#visit" className={link}>Store hours</Link>
        <Link href="/gaming#events" className={link}>Events</Link>
      </div>
      <nav aria-label="Trading card guides" className="mt-3 flex flex-wrap gap-x-5 text-sm">
        {links.map(([href,label]) => <Link key={href} className={link} href={href}>{label}</Link>)}
      </nav>
    </article>
  );
}
