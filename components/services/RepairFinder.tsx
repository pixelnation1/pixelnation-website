import Image from "next/image";
import Link from "next/link";


export const repairGroups = [
  { title: "Phones & tablets", service: "phone-repair", image: "phone-disassembly", symptom: "Cracked screen, weak battery, or charging trouble" },
  { title: "Android software repair", service: "mobile-software-repair", image: "phone-disassembly", symptom: "Boot loops, updates and owner account recovery" },
  { title: "Game consoles", service: "console-repair", image: "ps5-console", symptom: "No picture, overheating, or power issues" },
  { title: "Computers", service: "computer-repair", image: "laptop-motherboard-repair", symptom: "Slow laptop, broken display, or computer won’t start" },
  { title: "Appliances", service: "appliance-repair", image: "appliance-technician", symptom: "Washer, dryer, refrigerator, oven, or other appliance" },
  { title: "Data recovery", service: "data-recovery", image: "hard-drive-components", symptom: "Missing photos or files on a dead device" },
];

export function RepairFinder() {
  return (
    <section id="find-a-repair" aria-labelledby="repair-finder-heading" className="scroll-mt-24 border-b border-card-border bg-card py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4">
        <h2 id="repair-finder-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">
          What needs fixing?
        </h2>
        <Link className="inline-flex min-h-11 items-center text-sm text-accent underline" href="/repairs">See all repair services</Link>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {repairGroups.map(({ title, service, image, symptom }) => (
            <Link key={service} href={`/${service}`} className="flex items-center gap-4 rounded-xl border border-card-border bg-background p-4 hover:border-accent-secondary">
              <Image src={`/images/repair-photos/${image}.webp`} alt="" width={80} height={60} className="h-14 w-16 rounded-md object-cover" />
              <div><h3 className="font-semibold">{title}</h3><p className="text-sm text-muted">{symptom}</p></div>
            </Link>
          ))}
        </div>
        <p className="mt-5 text-sm text-muted">For appliance repair, request a service call or confirm drop-off before moving your appliance.</p>

      </div>
    </section>
  );
}
