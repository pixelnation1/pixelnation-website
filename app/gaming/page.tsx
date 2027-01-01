import Link from "next/link";
import { SITE } from "@/lib/site";
import { GOOGLE_MAPS_LINK } from "@/lib/contact-page";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Trading Cards & Community Gaming in Emporia, KS",
  description: "Join Friday Night Magic and Pokémon Trade Night at PixelNation in downtown Emporia. Browse singles, sell a collection or find a Commander table.",
  path: "/gaming",
});

const events = [
  ["Fridays", "Friday Night Magic", "Bring a deck or come watch a round at our Wizards Play Network store. Formats vary. Call ahead for the start time, tournament entry fee and deck rules.", "Magic: The Gathering", "/tcg/magic"],
  ["Second Sunday of each month · 3 PM", "Pokémon Trade Night", "Free and open to all ages. Bring a binder and a short wish list. Families and first-time collectors are welcome. This special event takes place outside regular store hours. The repair counter is closed.", "Pokémon cards", "/tcg/pokemon"],
  ["Ask about the next table", "Casual Commander", "Coming solo? Tell us what deck you brought and how you like to play. We’ll help you find a group. Call first if you’re looking for an open table today.", "Magic singles and decks", "/tcg/magic"],
];

const link = "inline-flex min-h-11 items-center font-bold text-accent-secondary hover:underline";
export default function GamingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-32 pt-8 text-white">
      <section className="relative isolate overflow-hidden rounded-3xl border border-cyan-300/30 bg-[#10052b] p-6 sm:p-12">
        <svg aria-hidden="true" viewBox="0 0 280 240" className="absolute right-8 top-1/2 hidden w-1/4 -translate-y-1/2 lg:block">
          {["#8769ff","#ff969d","#57f7e0"].map((color,i) => (
            <g key={color} transform={`rotate(${(i-1)*23} 140 209)`}>
              <rect x="80" y="28" width="120" height="180" rx="10" fill="#191141" stroke={color} strokeWidth="4"/>
              <rect x="90" y="38" width="100" height="160" rx="5" fill="none" stroke={color}/>
              <path fill={color} d="M132 78h16v24h12v8h16v16h-16v8h-12v24h-16v-24h-12v-8h-16v-16h16v-8h12z"/>
            </g>
          ))}
        </svg>
        <div className="lg:w-2/3">
          <p className="text-sm font-bold uppercase tracking-widest text-teal-300">Downtown Emporia, Kansas</p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">Trading cards &amp; community gaming</h1>
          <p className="mt-5 max-w-xl text-lg text-slate-200">Bring your binder, shuffle up for a game or just pull up a chair. If it’s your first visit, stop at the counter and we’ll introduce you to the table.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href="#events" className="inline-flex min-h-12 items-center rounded-xl bg-teal-300 px-5 font-bold text-slate-950 hover:bg-teal-200">Event calendar ↓</a>
            <Link className={link} href="/tcg">Shop cards →</Link>
            <a className={link} href="#sell">Sell a collection ↓</a>
          </div>
        </div>
      </section>
      <section id="events" className="scroll-mt-32 py-10">
        <h2 className="text-3xl font-bold">In-store event calendar</h2>
        <p className="mt-3 text-slate-300">All times Central. Confirm your session at <a className="underline" href={SITE.phoneHref}>{SITE.phone}</a> before traveling, especially on holidays.</p>
        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          {events.map(([when,title,details,shop,href]) => (
            <article key={title} className="flex flex-col rounded-2xl border border-white/15 bg-card p-6">
              <p className="text-sm font-bold text-teal-300">{when}</p>
              <h3 className="mt-2 text-2xl font-bold">{title}</h3>
              <p className="mb-4 mt-3 grow leading-relaxed text-slate-300">{details}</p>
              <Link className={link} href={href}>{shop} →</Link>
            </article>
          ))}
        </div>
      </section>
      <div className="grid gap-8 border-t border-white/15 pt-8 md:grid-cols-2">
        <section id="sell" className="scroll-mt-32">
          <h2 className="text-2xl font-bold">Buy, sell or trade cards</h2>
          <p className="mt-3 leading-relaxed text-slate-300">Browse <Link className="underline" href="/tcg/singles">singles</Link> and <Link className="underline" href="/tcg/sealed">sealed products</Link>. To sell Magic or Pokémon cards to PixelNation, call with the approximate collection size, condition and a few highlights. We’ll confirm what we’re buying and arrange a review before you haul it in.</p>
          <Link className={link} href="/buy-sell-trade">How to sell your cards →</Link><br />
          <Link className={link} href="/collector-hub">Build a trade list in Collector Hub →</Link>
        </section>
        <section>
          <h2 className="text-2xl font-bold">Plan your visit</h2>
          <p className="mt-3 text-slate-300">22 E. 5th Ave, Emporia, KS 66801</p>
          <a className={link} href={GOOGLE_MAPS_LINK}>Get directions →</a>
          <p><Link className="underline" href="/#visit">Regular shop hours</Link> · <a className="underline" href={SITE.phoneHref}>{SITE.phone}</a></p>
          <Link className={link} href="/start-repair">Bringing a device? Start a repair →</Link>
        </section>
      </div>
    </div>
  );
}
