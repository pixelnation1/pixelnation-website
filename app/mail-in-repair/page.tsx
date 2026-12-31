import { RepairAnswerSection } from "@/components/seo/RepairAnswerCards";
import { answersFor } from "@/lib/seo/repair-answers";
import { MailTimeline } from "@/components/contact/MailTimeline";
import Image from "next/image";
import Link from "next/link";
import { NationwideRequestForm } from "@/components/contact/NationwideRequestForm";
import { RepairStatusActions } from "@/components/RepairStatusLink";
import { Button } from "@/components/ui/Button";
import { MAIL_IN_SERVICES } from "@/lib/nationwide-repair";
import { getRepairRequest } from "@/lib/repair-request";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";
import { MAIL_IN_SPECIALTIES } from "@/lib/seo/mail-in-specialties";
import { PageStructuredData } from "@/components/seo/PageStructuredData";

export const metadata = createPageMetadata({
  title: "Nationwide Mail-In Electronics Repair & Data Recovery | PixelNation",
  description: "Request nationwide mail-in electronics repair, microsoldering, console repair or data recovery from PixelNation in Emporia, Kansas. Request a quote, receive shipping instructions and track your repair.",
  path: "/mail-in-repair",
  titleAbsolute: true,
});

const repairs = [
  { title: "Phones & tablets", detail: "Charging issues, no power, liquid damage and more.", slug: "phone-repair", image: "phone-disassembly" },
  { title: "Game consoles", detail: "HDMI, power and board-level faults.", slug: "console-repair", image: "ps5-console" },
  { title: "Computers", detail: "Laptop issues, display faults or no power.", slug: "computer-repair", image: "circuit-board-microsoldering" },
  { title: "Board repair", detail: "Damaged connectors, traces and circuit faults.", slug: "board-repair", image: "circuit-board-microsoldering" },
  { title: "Data recovery", detail: "Important files on damaged devices or storage media.", slug: "data-recovery", image: "hard-drive-components" },
];

export default async function MailInRepairPage({ searchParams }: { searchParams: Promise<{ repair?: string | string[]; sender?: string | string[] }> }) {
  const query = await searchParams;
  const request = getRepairRequest(query.repair);
  const service = request?.inquiry;
  const initialService = service && MAIL_IN_SERVICES.some(item => item === service) ? service : undefined;
  const initialShop = query.sender === "shop";
  return (
    <article>
      <PageStructuredData breadcrumbs={[{ name: 'Home', path: '/' }, { name: 'Mail-in repair', path: '/mail-in-repair' }]} service={{ name: 'Nationwide mail-in electronics repair', description: 'Mail-in electronics repair for eligible devices from across the United States.', serviceType: 'Mail-in electronics repair', path: '/mail-in-repair', nationwide: true }} />
      <header className="border-b border-card-border bg-gradient-to-br from-accent-secondary-muted via-background to-card">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-9 sm:py-14 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <nav aria-label="Breadcrumb" className="mb-4 text-xs text-muted"><Link href="/" className="hover:text-accent">Home</Link><span className="mx-2">/</span>Mail-in repair</nav>
            <p className="text-sm font-semibold text-accent-secondary">Nationwide mail-in repair • Emporia, Kansas</p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Expert repair, wherever you are.</h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">From damaged console ports to dead phones and complex logic-board failures, send eligible devices to our Kansas repair bench from across the United States.</p>
            <div className="cta-group mt-6"><Button href="#mail-in-request">Start a mail-in request</Button><Button href="#track-mail-in" variant="secondary">Track a repair</Button></div>
            <p className="mt-4 text-sm text-muted">Represent a repair business? <Link href="/repair-partners" className="font-semibold text-accent underline">Explore shop partnerships.</Link></p>
          </div>
          <Image src="/images/ps5-hdmi-port-replacement-before-after.webp" alt="Close-up comparison of a PS5 HDMI port before and after replacement" width={640} height={430} sizes="(min-width: 1024px) 500px, 100vw" priority className="w-full rounded-2xl border border-card-border object-contain bg-card"/>
        </div>
      </header>
      <section aria-labelledby="mail-services" className="border-b border-card-border">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
          <aside className="mb-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-card-border bg-background p-5">
            <div><p className="text-xs font-semibold uppercase tracking-widest text-accent">Console repair</p><h2 className="mt-1 text-xl font-bold">PS5 HDMI port replacement · check current pricing on the repair form</h2><p className="mt-1 text-sm text-muted">Shipping is quoted separately. Additional work requires your approval.</p></div>
            <Link className="rounded-lg bg-accent px-4 py-3 font-bold text-background" href={"/mail-in-repair?repair=ps5-hdmi-repair"+(initialShop?"&sender=shop":"")+"#mail-in-request"}>Request PS5 repair →</Link>
          </aside>
          <h2 id="mail-services" className="text-2xl font-bold tracking-tight sm:text-3xl">What can I send in?</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-5">{repairs.map(repair => <Link key={repair.slug} href={"/mail-in-repair?repair=" + repair.slug + (initialShop ? "&sender=shop" : "") + "#mail-in-request"} className="group overflow-hidden rounded-xl border border-card-border bg-card hover:border-accent-secondary">
            <Image src={"/images/repair-photos/" + repair.image + ".webp"} alt="" width={400} height={240} sizes="(min-width: 1024px) 270px, 48vw" className="aspect-[1.65] w-full object-cover"/>
            <div className="p-3 sm:p-4"><h3 className="font-bold">{repair.title}</h3><p className="mt-1 text-sm text-muted">{repair.detail}</p><span className="mt-3 inline-block text-sm font-semibold text-accent group-hover:underline">Request a quote →</span></div>
          </Link>)}</div>
          <p className="mt-4 text-sm text-muted">Not sure if your device is eligible? Select “Not sure which repair” in the form. If recovering files is the priority, visit our <Link href="/data-recovery" className="text-accent underline">data recovery center</Link> for specific options. Contact us before sending loose boards, oversized equipment or battery-damaged devices.</p>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-8"><h2 className="text-2xl font-bold">Specialized nationwide repair guides</h2><ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{MAIL_IN_SPECIALTIES.map(item => <li key={item.slug}><Link href={"/mail-in-repair/"+item.slug} className="flex min-h-11 h-full items-center rounded-xl border border-card-border bg-card p-4 font-semibold hover:text-accent">{item.title}</Link></li>)}</ul></section>
      <section aria-labelledby="mail-in-heading" className="scroll-mt-24">
        <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-9 sm:py-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-12">
          <div id="mail-in-request" className="min-w-0 scroll-mt-28 rounded-2xl border border-white/20 bg-card p-4 sm:p-7 lg:col-start-2 lg:row-start-1">
            <h2 id="mail-in-heading" className="text-2xl font-bold">Request a mail-in repair</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">Wait for approval before shipping. Postage is separate. Do not ship a damaged, swollen, leaking or recalled battery.</p>
            <a className="mb-2 inline-flex min-h-11 items-center text-sm font-semibold text-accent-secondary underline" href="#shipping-guide">Shipping &amp; packing instructions</a>
            <NationwideRequestForm key={String(initialService) + ":" + String(query.repair) + ":" + initialShop} mode="mail-in" initialService={initialService} initialRequestCode={request && typeof query.repair === "string" ? query.repair : undefined} initialShop={initialShop} preview={process.env.VERCEL_ENV !== "production"}/>
          </div>
          <div id="shipping-guide" className="min-w-0 lg:col-start-1 lg:row-start-1">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">How mail-in repair works</h2>
            <ol className="mt-6 space-y-5">{[
              ["Request a repair", "Tell us what happened. When your ticket opens, save your repair number, private link and prefilled PDF."],
              ["Wait for confirmation", "Wait for our approval before shipping. We’ll confirm eligibility, packing instructions, shipping costs and any initial fees."],
              ["Ship the approved device", "Print the latest packing slip from your private timeline and put it inside the box. Buy postage separately and save your tracking receipt."],
              ["Review the quote", "We’ll explain findings, estimated costs, turnaround and applicable warranty. Approve the work before we proceed."],
              ["Get your device back", "We confirm the outcome, arrange payment and coordinate return shipment. Shipping charges are confirmed with your quote."],
            ].map(([title, body], i) => <li key={title} className="flex gap-4"><span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent-secondary/40 bg-accent-secondary-muted font-bold text-accent-secondary">{i+1}</span><div><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm leading-relaxed text-muted">{body}</p></div></li>)}</ol>
            <div className="mt-7 rounded-xl border border-card-border bg-card p-5">
              <h3 className="font-bold">Before you ship</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
                <li>Wait for our confirmation. We’ll provide the address and what to include.</li>
                <li>Back up the device if possible, unless data recovery is the priority. Do not reset or format a device you need data from.</li>
                <li>Use rigid packaging with cushioning. Remove loose accessories unless we ask for them. Use tracking and ask your carrier about coverage.</li>
                <li><strong className="text-foreground">Do not ship a swollen, damaged, leaking or recalled battery.</strong> Contact us first and follow your carrier’s lithium-battery requirements. <a href="https://pe.usps.com/text/pub52/welcome.htm" target="_blank" rel="noopener noreferrer" className="text-accent underline">USPS shipping restrictions</a>.</li>
                <li>Do not send passwords or device passcodes in the request or package.</li>
              </ul>
            </div>
            <a className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-secondary underline" href="#mail-in-request">Back to the request form</a>
          </div>
        </div>
      </section>
      <section className="border-t border-card-border bg-card">
        <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-8 sm:py-12 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold">Mail-in questions</h2>
            {[
              ["What if I don’t have a printer?", "Once approved, put a note with your RF repair number and device model inside the box. Leave off passwords and passcodes."],
              ["How much does it cost?", "Pricing depends on the model, fault and required work. We confirm any diagnostic fees, repair cost, shipping and applicable warranty before you commit."],
              ["How long will it take?", "Shipping time and repair complexity vary. We’ll provide an estimated turnaround after we inspect your device."],
              ["What if my device cannot be repaired?", "We explain the findings and discuss your options. Diagnostic charges, return shipping and any other fees are confirmed before service; repair and recovery outcomes are not guaranteed."],
              ["Can I send a device from a repair shop?", "Yes. Select the repair shop or business option and add your own job reference. We’ll contact the shop’s designated representative."],
            ].map(([question, answer]) => <details key={question} className="border-b border-card-border py-4"><summary className="cursor-pointer font-semibold">{question}</summary><p className="mt-3 text-sm leading-relaxed text-muted">{answer}</p></details>)}
          </div>
          <div id="track-mail-in" className="scroll-mt-24 rounded-2xl border border-card-border bg-background p-5 sm:p-7">
            <h2 className="text-xl font-bold">Track your repair or reprint your form</h2>
            <p className="mt-2 text-sm text-muted">Use your private mail-in link for the timeline and latest paperwork. The barcode identifies your repair at our shop. Carrier tracking is separate.</p>
            <MailTimeline/>
            <details>
              <summary className="min-h-11 cursor-pointer py-3 font-semibold text-accent-secondary">Have an in-store RF code instead?</summary>
              <RepairStatusActions/>
            </details>
            <p className="mt-5 border-t border-card-border pt-4 text-sm text-muted">Need help before shipping? Call <a href={SITE.phoneHref} className="text-accent underline">{SITE.phone}</a>.</p>
          </div>
        </div>
      </section>
    <RepairAnswerSection items={answersFor("Local and mail-in") .filter(item=>item.id==="nationwide-mail"||item.id==="mail-safety")} mailIn />
</article>
  );
}
