import { ResumeRepair } from "@/components/contact/RepairExtras";
import { ShopHoursToday } from "@/components/ShopHoursToday";
import { SITE } from "@/lib/site";
import type { pixelLinks } from "@/lib/pixel-links";

export const metadata = { title: "Requests and tracking", robots: { index: false } };
type Topic = keyof typeof pixelLinks | "prices" | "question" | "status" | "wanted" | "callback";
const groups: [string, [Topic, string][]][] = [
  ["Check an existing request", [["status","Repair or appliance · RF code"],["mail-status","Mail-in timeline & packing slip"],["print-status","3D print · PN reference"]]],
  ["Request service", [["prices","Check live phone & console prices"],["repair","Start a local repair"],["mail","Ship a device for repair"],["appliance","Request an appliance visit"],["recovery","Recover files"],["board","Board repair"],["callback","Request a call"],["question","Ask the shop"]]],
  ["Prints, cards & classes", [["print","Get a 3D print quote"],["wanted","Request a card"],["workshops","Community workshops"],["academy","Repair Academy enrollment"]]],
];
export default function ChatHelp() {
  return <div className="mx-auto max-w-4xl px-4 py-10">
    <p className="text-sm font-bold uppercase tracking-wider text-accent-secondary">PixelNation · Emporia</p>
    <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Requests and tracking</h1>
    <p className="mt-3 text-muted">Pick your next step. Your chat messages stay out of the forms.</p>
    <ResumeRepair />
    {groups.map(([title, links]) => <section key={title} className="mt-8">
      <h2 className="mb-3 text-xl font-semibold">{title}</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {links.map(([slug,label])=><a key={slug} className="flex min-h-16 items-center justify-between gap-2 rounded-xl border border-white/20 bg-card px-4 py-3 font-semibold hover:border-accent focus-visible:outline-accent" href={"/chat/"+slug}>{label}<span aria-hidden className="text-accent">→</span></a>)}
      </div>
    </section>)}
    <div className="mt-8 border-t border-white/15 pt-5">Need help? <a className="text-accent underline" href={SITE.phoneHref}>{SITE.phone}</a><ShopHoursToday /></div>
  </div>;
}
