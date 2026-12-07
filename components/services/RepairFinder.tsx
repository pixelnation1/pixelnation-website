import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { PS5_HDMI_PATH, XBOX_REPAIR_PATH } from "@/lib/site";
import { repairRequestHref } from "@/lib/repair-request";

const repairGroups = [
  {
    title: "Phones & tablets",
    links: [
      { label: "Cracked screen or weak battery", href: "/phone-repair#common-phone-repairs" },
      { label: "Loose port or won’t charge", href: "/services/charging-port-repair" },
      { label: "Water or liquid damage", href: "/services/liquid-damage-repair" },
    ],
  },
  {
    title: "Game consoles",
    links: [
      { label: "PS5 turns on but has no picture", href: PS5_HDMI_PATH },
      { label: "Xbox Series X/S has no picture or power", href: XBOX_REPAIR_PATH },
      { label: "Switch or other console problems", href: "/console-repair" },
    ],
  },
  {
    title: "Computers & lost files",
    links: [
      { label: "Laptop or desktop won’t start", href: "/computer-repair" },
      { label: "Need photos or files from a dead device", href: "/data-recovery" },
      { label: "Need circuit board repair", href: "/board-repair" },
    ],
  },
];

export function RepairFinder() {
  return (
    <section id="find-a-repair" aria-labelledby="repair-finder-heading" className="scroll-mt-24 border-b border-card-border bg-card py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4">
        <h2 id="repair-finder-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">
          What needs fixing?
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {repairGroups.map(({ title, links }) => (
            <div key={title} className="rounded-xl border border-card-border bg-background p-4">
              <h3 className="px-2 font-semibold text-foreground">{title}</h3>
              <ul className="mt-2 divide-y divide-card-border">
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <Link href={href} className="flex min-h-11 items-center justify-between gap-3 rounded-md px-2 py-2 text-sm font-medium text-foreground hover:bg-accent-muted hover:text-accent focus-visible:outline-2 focus-visible:outline-accent">
                      {label}
                      <span aria-hidden="true" className="text-accent">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/appliance-repair" className="inline-flex min-h-11 items-center font-medium text-accent underline underline-offset-4">
            Appliance repair
          </Link>
          <Button href={repairRequestHref()} variant="outline">Help me find the right repair</Button>
        </div>
      </div>
    </section>
  );
}
