import { RepairAnswerSection } from "@/components/seo/RepairAnswerCards";
import { answersFor } from "@/lib/seo/repair-answers";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { RepairServiceDetails } from "@/components/services/RepairServiceDetails";
import { RepairServiceIntro } from "@/components/services/RepairServiceIntro";
import { PhoneRepairStructuredData } from "@/components/services/PhoneRepairStructuredData";
import { resolveRepairPageFaqs, toSchemaFaqs } from "@/lib/faq";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title:
    "Phone Repair in Emporia, KS | iPhone, Samsung & Charging Port Repair | PixelNation",
  description:
    "Professional phone repair in Emporia, KS for iPhone, Samsung, and other smartphones. Screen replacement, battery replacement, charging port repair, water damage, and board-level diagnostics.",
  path: "/phone-repair",
  ogImage: "/images/repair-photos/phone-disassembly.webp",
  titleAbsolute: true,
});

const services = [
  {
    title: "Screen Replacement",
    body: "Cracked glass, damaged OLED or LCD panels, touch issues, and display lines on iPhone, Samsung Galaxy, Google Pixel, and other smartphones.",
  },
  {
    title: "Battery Replacement",
    body: "Weak batteries, sudden shutdowns, swelling concerns, slow charging, and phones that no longer last through the day.",
  },
  {
    title: "Charging Port Repair",
    body: "Loose ports, intermittent charging, damaged connectors, debris-related failures, and deeper charging-circuit faults.",
  },
  {
    title: "Camera Repair",
    body: "Rear camera, selfie camera, focus, shaking, black-screen camera, and lens-related problems after drops or impact.",
  },
  {
    title: "Speaker & Microphone Repair",
    body: "Low call volume, distorted audio, muffled microphones, speakerphone problems, and audio issues after dust or liquid exposure.",
  },
  {
    title: "Back Glass Repair",
    body: "Broken rear glass and housing damage that can expose internal parts to dust, moisture, and further impact damage.",
  },
  {
    title: "Water Damage Recovery",
    body: "Careful liquid-damage assessment, corrosion treatment, power-path testing, and recovery-focused repair options.",
  },
  {
    title: "Data Recovery",
    body: "Recovery paths for important photos, videos, contacts, and documents when a phone will not power on or boot normally.",
  },
  {
    title: "Board-Level Repair",
    body: "Microsoldering phone repair for damaged circuits, failed charging ICs, connector faults, shorts, traces, and pads.",
  },
];

const questions = resolveRepairPageFaqs("phone-repair", 8);

export default function PhoneRepairPage() {
  return (
    <article>
      <PhoneRepairStructuredData faq={toSchemaFaqs(questions)} serviceOffers={services.map(({ title, body }) => ({ name: title, description: body }))} />
      <RepairServiceIntro category="phone-repair" />
      <section className="mx-auto max-w-6xl px-4 py-6 sm:py-8"><div className="rounded-2xl border border-card-border bg-card p-6"><h2 className="text-2xl font-bold">Advanced Android software repair</h2><p className="mt-2 text-muted">From $29.99 for software diagnostics. We evaluate failed updates, boot loops, firmware problems and verified-owner account recovery options.</p><div className="cta-group mt-4"><Button href="/mobile-software-repair">View software services & pricing</Button><Link href="/mobile-software-repair/request" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">Request software repair</Link></div></div></section>
      <RepairServiceDetails category="phone-repair" questions={questions} />
    <RepairAnswerSection items={answersFor("Phone repair")} />
</article>
  );
}
