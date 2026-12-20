import { ShopHoursToday } from "@/components/ShopHoursToday";
import { PS5_DROP_OFF } from "@/lib/console-hdmi";
import Link from "next/link";
import { FaqSection } from "@/components/faq/FaqSection";
import { RepairExpectations } from "@/components/services/RepairExpectations";
import { Button } from "@/components/ui/Button";
import { repairRequestHref } from "@/lib/repair-request";
import { REPAIR_CATEGORIES } from "@/lib/repairs-page";
import { SITE } from "@/lib/site";
import type { FaqItem } from "@/lib/seo/types";

const topics = {
  "phone-repair": [
    { id: "phone-services", title: "Screen or battery trouble", body: "Cracked glass, lines on the display, or touch that stops responding? Tell us your model so we can check screen options. For battery issues, mention how long a charge lasts and whether the phone shuts off unexpectedly." },
    { id: "common-phone-repairs", title: "Charging, sound, or camera issues", body: "We also check loose ports, microphones, speakers, cameras, and liquid damage. If getting photos back is your priority, tell us before we start." },
  ],
  "computer-repair": [
    { id: "common-problems", title: "Computer won’t start", body: "Tell us whether any lights or fans come on and what appears on the screen. That helps us narrow down power, display, and startup faults on laptops, desktops, and Macs." },
    { id: "services", title: "Slow, noisy, or overheating", body: "We check storage health, cooling, and software before recommending a repair or upgrade. If you need files from a failing drive, mention that first." },
  ],
  "console-repair": [
    { id: "hdmi-repair", title: "Console turns on, but there’s no picture", body: "If the TV still says No Signal with a known-good cable, we can inspect the HDMI connector and video circuitry. Tell us whether the port feels loose or the console took a fall." },
    { id: "common-problems", title: "Power, heat, or charging trouble", body: "We check consoles that shut down during play, won’t power on, or won’t charge. Include the model and when the problem starts so we can plan the right checks." },
  ],
  "data-recovery": [
    { id: "phone-recovery", title: "Photos on a dead phone", body: "Tell us which photos, contacts, or messages matter most and what happened before the phone stopped working. Avoid a factory reset while you’re trying to recover files." },
    { id: "drive-recovery", title: "A drive won’t open", body: "If a computer asks you to format the drive, cancel the prompt. Avoid writing new files to it. Tell us whether it’s a hard drive, SSD, or USB stick and which folders you want back." },
  ],
  "board-repair": [
    { id: "dead-device", title: "Device has no power", body: "We check the power and charging circuits to narrow down the fault. Tell us about any liquid exposure, drop, or previous repair, especially if you need data from the device." },
    { id: "microsoldering", title: "Damaged port or board connector", body: "Under the microscope we can inspect broken connectors, lifted pads, and torn traces. The condition of the board determines what can be repaired and what it will cost." },
  ],
  "appliance-repair": [
    { id: "appliances", title: "Which appliances we service", body: "Call about refrigerators, washers, dryers, and ovens. A photo of the model label and any error code helps us confirm whether we can service your unit." },
    { id: "common-problems", title: "Dryer won’t heat or washer won’t drain", body: "Tell us what happens during a cycle. For a dryer, does the drum turn without heat? For a washer, does water remain after the cycle? Leave the appliance in place; we come to you." },
  ],
} as const;

type Props = {
  category: keyof typeof topics;
  questions: readonly FaqItem[];
  children?: React.ReactNode;
};

const dropOffNotes = {
  "phone-repair": "Bring the phone and tell us which feature stopped working.",
  "computer-repair": "For a laptop charging issue, bring the power adapter you normally use.",
  "console-repair": "For a PS5 HDMI repair: " + PS5_DROP_OFF + " For other console repairs, call if you’re unsure what to bring.",
  "data-recovery": "Bring the device or drive that holds the files and tell us which files matter most.",
  "board-repair": "Call before bringing a loose board so we can confirm what we need for testing.",
  "appliance-repair": "Have the model number available at your service location. We come to you.",
};

export function RepairServiceDetails({ category, questions, children }: Props) {
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 py-5 sm:py-8">
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-8">
          {topics[category].map(({ id, title, body }) => (
            <section key={id} id={id} className="scroll-mt-24">
              <h2 className="text-lg font-semibold">{title}</h2>
              <p className="mt-1 max-w-prose text-sm leading-relaxed text-muted sm:text-base">{body}</p>
            </section>
          ))}
        </div>
        {children}
      </div>
      <RepairExpectations />
      <div className="mx-auto max-w-6xl px-4 pb-6">
        <details id="faq" className="scroll-mt-24 border-b border-card-border">
          <summary className="cursor-pointer py-4 font-semibold">More questions about {REPAIR_CATEGORIES[category].title.toLowerCase()}</summary>
          <FaqSection id={category + "-faq"} title="Repair questions" items={questions} initialVisible={3} className="pb-4" />
        </details>
        <p className="mt-4 text-sm"><strong>{category === "appliance-repair" ? "Before your service call" : "What to bring"}</strong> · {dropOffNotes[category]}</p>
        <ShopHoursToday />
        <div className="cta-group mt-5">
          <Button href={repairRequestHref(category)}>Request a Repair</Button>
          <Button href={SITE.maps.directionsUrl} variant="secondary">Get directions</Button>
          {category !== "appliance-repair" && <Link className="inline-flex min-h-11 items-center justify-center text-sm text-accent underline" href={repairRequestHref(category, true)}>Mail-in request</Link>}
          {(category === "board-repair" || category === "data-recovery" || category === "console-repair") && <><Link className="inline-flex min-h-11 items-center justify-center text-sm text-accent underline" href="/repair-partners">For repair shops</Link><Link className="inline-flex min-h-11 items-center justify-center text-sm text-accent underline" href="/repair-bench">Repair breakdowns</Link></>}
        </div>
      </div>
    </>
  );
}
