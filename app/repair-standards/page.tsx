import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { BOOK_REPAIR_HREF } from "@/lib/repair-request";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

export const metadata = createPageMetadata({
  title: "Repair Standards & Warranty",
  description: "Understand PixelNation repair assessment, estimates, authorization, device data, testing, and applicable invoice-specific warranty coverage.",
  path: "/repair-standards",
});

const steps = [
  { title: "Tell us what happened", body: "Share symptoms, impact or liquid history and prior repair attempts. Let us know immediately if saving files is more important than restoring the device." },
  { title: "Assessment & estimate", body: "We inspect the device and discuss the recommended work. Any applicable diagnostic fee is disclosed before or at intake. Initial estimates can change if inspection reveals additional damage." },
  { title: "Approval before additional work", body: "We seek approval before exceeding the approved estimate, unless you have already authorized work within an agreed range in writing or at intake." },
  { title: "Repair and evaluation", body: "We carry out the agreed work and check the relevant functions where possible. Timing depends on the actual fault, parts availability, queue and any shipping time." },
  { title: "Results & follow-up", body: "We communicate the repair outcome and applicable charges. Ask us to explain any remaining issues and warranty coverage documented on your invoice." },
];

const questions = [
  { title: "Is every repair covered by a warranty?", body: "Not every service has the same coverage. Repair warranties, when offered, cover only the parts and labor described on your invoice for the stated period. Ask about your repair’s coverage before authorizing work." },
  { title: "What is usually excluded?", body: "New physical damage, liquid exposure, misuse, unauthorized repairs, unrelated software problems and unrelated failures are typically excluded. Manufacturer and third-party product warranties follow their own terms." },
  { title: "What if the same problem comes back?", body: "Contact us with your repair reference or invoice and describe the symptoms. We can evaluate whether the issue is related to the original work and whether the written coverage applies." },
  { title: "Can a repair guarantee my files will be safe?", body: "No. Repair and recovery involve risk of data loss or further device failure, especially when a device or storage is already damaged. Back up your data if possible, and tell us if recovery is the priority. Do not submit device passwords or account credentials through a website inquiry." },
  { title: "Will my device be like new afterward?", body: "A repair does not guarantee a device will be restored to new condition or that its manufacturer warranty will remain in effect. We explain the recommended scope and any known limitations." },
];

export default function Page() {
  return (
    <article>
      <section className="border-b border-card-border bg-gradient-to-b from-accent-secondary-muted to-background">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <p className="text-sm font-semibold text-accent-secondary">Local and mail-in repair</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Repair standards &amp; warranty</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">Understand the work, cost, data risks and any applicable warranty before a repair goes ahead. Your written estimate, authorization and invoice describe the terms for your particular job.</p>
          <div className="cta-group mt-6"><Button href={BOOK_REPAIR_HREF}>Start a repair</Button><Button href="#warranty" variant="outline">Warranty information</Button></div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16" aria-labelledby="process">
        <h2 id="process" className="text-3xl font-bold tracking-tight">What happens when you request a repair</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-xl border border-card-border bg-card p-5">
              <span className="text-sm font-semibold text-accent-secondary">Step {index + 1}</span>
              <h3 className="mt-2 text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
          <li className="rounded-xl border border-card-border bg-card p-5">
            <h3 className="text-lg font-bold">Already have a repair ticket?</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">Use your repair reference to check updates, or contact us directly if you need help.</p>
            <Link href="/#track-repair" className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent underline">Track your repair</Link>
          </li>
        </ol>
      </section>
      <section id="warranty" className="scroll-mt-24 border-y border-card-border bg-card" aria-labelledby="warranty-heading">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:py-16 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <h2 id="warranty-heading" className="text-3xl font-bold tracking-tight">Warranty questions</h2>
            <p className="mt-4 text-muted">Coverage varies by repair and device condition. We do not advertise one blanket warranty period for every service.</p>
            <p className="mt-5 text-sm leading-relaxed text-muted">This guide summarizes our existing <Link href="/terms-of-service#parts-warranty" className="font-semibold text-accent underline">Terms of Service</Link>. Your actual written repair terms and invoice apply to your transaction. See also our <Link href="/privacy-policy" className="font-semibold text-accent underline">Privacy Policy</Link>.</p>
          </div>
          <div className="divide-y divide-card-border rounded-xl border border-card-border bg-background px-5">
            {questions.map(({ title, body }) => (
              <details key={title} className="py-1">
                <summary className="cursor-pointer py-4 font-semibold">{title}</summary>
                <p className="pb-5 text-sm leading-relaxed text-muted">{body}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <h2 className="text-2xl font-bold">Questions about a completed repair?</h2>
        <p className="mt-3 max-w-2xl text-muted">Have your invoice or repair reference available. Call <a href={SITE.phoneHref} className="text-accent underline">{SITE.phone}</a> or contact our shop in Emporia so we can review your case.</p>
        <div className="cta-group mt-5"><Button href="/contact">Contact PixelNation</Button><Button href="/why-choose-pixelnation" variant="outline">Why choose us?</Button></div>
      </section>
    </article>
  );
}
