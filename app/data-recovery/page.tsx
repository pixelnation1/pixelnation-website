import { RepairAnswerSection } from "@/components/seo/RepairAnswerCards";
import { answersFor } from "@/lib/seo/repair-answers";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { RepairStatusActions } from "@/components/RepairStatusLink";
import { RecoveryPricing } from "@/components/services/RecoveryPricing";
import { DataRecoveryStructuredData } from "@/components/services/DataRecoveryStructuredData";
import { DATA_RECOVERY_METADATA } from "@/lib/data-recovery-page";
import { RECOVERY_CATEGORIES, RECOVERY_CENTER_FAQS, RECOVERY_PROCESS } from "@/lib/data-recovery-center";
import { repairRequestHref } from "@/lib/repair-request";
import { createPageMetadataFromLegacy } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

export const metadata = createPageMetadataFromLegacy(DATA_RECOVERY_METADATA);

export default function DataRecoveryPage() {
  return <article>
    <DataRecoveryStructuredData/>
    <header className="border-b border-card-border bg-gradient-to-br from-accent-secondary-muted via-background to-card">
      <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-9 sm:py-14 lg:grid-cols-[1.16fr_0.84fr]">
        <div>
          <nav aria-label="Breadcrumb" className="mb-4 text-xs text-muted"><Link href="/" className="hover:text-accent">Home</Link><span className="mx-2">/</span>Data recovery</nav>
          <p className="text-sm font-semibold text-accent-secondary">Data recovery in Emporia, Kansas · Nationwide mail-in</p>
          <h1 className="mt-2 max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">Your data matters more than the device.</h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">Family photos. Business documents. Messages. Years of memories. When a phone, computer or storage device fails, we evaluate a data-first recovery path with your authorization and the original device in mind.</p>
          <div className="cta-group mt-6"><Button href="#choose-device">Choose your device</Button><Button href={repairRequestHref("data-recovery",true)} variant="secondary">Request mail-in recovery</Button></div>
          <p className="mt-4 text-sm text-muted">Local to Emporia? <Link href={repairRequestHref("data-recovery")} className="text-accent underline">Request a local evaluation</Link> or call <a href={SITE.phoneHref} className="font-semibold text-accent underline">{SITE.phone}</a>.</p>
          <div className="mt-5 rounded-xl border-l-4 border-accent-secondary bg-card p-4 text-sm leading-relaxed"><strong>Protect your files first.</strong> <span className="text-muted">Avoid factory resets, formatting and repeated attempts to power on a failing drive or physically damaged device. If a battery is damaged, do not ship it.</span></div>
        </div>
        <div className="space-y-4">
          <Image src="/images/repair-photos/hard-drive-components.webp" alt="Illustrative close-up of hard-drive components" width={600} height={360} priority sizes="(min-width: 1024px) 450px, 92vw" className="hidden aspect-[2/1] w-full rounded-2xl border border-card-border object-cover sm:block"/>
          <RecoveryPricing/>
        </div>
      </div>
    </header>
    <section id="choose-device" className="scroll-mt-24 border-b border-card-border">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">What do you need data recovered from?</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {RECOVERY_CATEGORIES.map(item => <Link key={item.slug} id={item.slug === "iphone" ? "phone-recovery" : item.slug === "hard-drive" ? "drive-recovery" : undefined} href={"/data-recovery/"+item.slug} className="group flex min-w-0 scroll-mt-24 flex-col rounded-xl border border-card-border bg-card p-5 hover:border-accent-secondary">
            <h3 className="text-lg font-bold">{item.card}</h3><p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{item.description}</p><span className="mt-4 inline-flex min-h-11 items-center font-semibold text-accent group-hover:underline">Explore recovery options →</span>
          </Link>)}
          <div className="rounded-xl border border-card-border bg-card p-5"><h3 className="text-lg font-bold">Other devices & business storage</h3><p className="mt-2 text-sm leading-relaxed text-muted">Have a computer, game console, NAS, RAID or unusual storage device? Tell us about it first so we can confirm whether we can evaluate it or discuss a specialist pathway.</p><Link className="mt-4 inline-flex min-h-11 items-center font-semibold text-accent underline" href={repairRequestHref("data-recovery")}>Ask about your device →</Link></div>
        </div>
      </div>
    </section>
    <section className="border-b border-card-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:py-12 lg:grid-cols-[1fr_1fr]">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">A data-first approach</h2>
          <p className="mt-3 leading-relaxed text-muted">A typical repair restores the device. Data recovery is different: the priority is preserving and returning the files you need, even if the device cannot be restored to reliable everyday use.</p>
          <ul className="mt-5 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
            <li>Photos, videos and family memories.</li>
            <li>Documents, work files and other user-accessible content.</li>
            <li>Media and files on eligible hard drives, SSDs and removable storage.</li>
            <li>Data-first evaluation for dead devices and board-level faults.</li>
          </ul>
          <p className="mt-5 text-sm text-muted">Some storage faults are not recoverable. We will discuss the realistic possibilities and limitations after evaluation.</p>
          <Link className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline" href="/repair-bench/dead-phone-data-recovery">Read an educational dead-phone recovery breakdown →</Link>
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">How recovery works</h2>
          <ol className="mt-5 space-y-4">{RECOVERY_PROCESS.map((step,i)=><li key={step.title} className="flex gap-4"><span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent-secondary/40 bg-background font-semibold text-accent-secondary">{i+1}</span><div><h3 className="font-semibold">{step.title}</h3><p className="mt-1 text-sm leading-relaxed text-muted">{step.body}</p></div></li>)}</ol>
        </div>
      </div>
    </section>
    <section aria-labelledby="privacy-data" className="mx-auto grid max-w-6xl items-start gap-6 px-4 py-8 sm:py-12 lg:grid-cols-2">
      <div className="rounded-2xl border border-card-border bg-card p-5 sm:p-7">
        <h2 id="privacy-data" className="text-2xl font-bold">Your privacy & authorization</h2>
        <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-relaxed text-muted"><li>Only request service for devices you own or are authorized to manage.</li><li>Do not submit passcodes, account passwords, private files or sensitive information in an online request or shipping package.</li><li>We discuss access requirements with the authorized customer separately. Encryption and missing credentials may prevent recovery; we do not provide passcode bypass.</li><li>We review the file types, destination storage and appropriate delivery arrangements before recovery work.</li></ul>
        <p className="mt-5 text-sm text-muted">Review our <Link href="/privacy-policy" className="text-accent underline">privacy policy</Link> and <Link href="/terms-of-service" className="text-accent underline">terms of service</Link>.</p>
      </div>
      <div className="rounded-2xl border border-card-border bg-card p-5 sm:p-7">
        <h2 className="text-2xl font-bold">For repair shops & businesses</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">Have a complex recovery beyond your usual repair services? Refer an eligible device through your business, include your own ticket reference on a mail-in request and discuss recurring partner pricing.</p>
        <div className="cta-group mt-4"><Button href="/repair-partners">Explore partnerships</Button><Button href="/mail-in-repair?repair=data-recovery&sender=shop#mail-in-request" variant="secondary">Submit a shop job</Button></div>
        <p className="mt-4 text-sm text-muted">For agency evidence or formal forensic work, contact us about your requirements before sending anything. This consumer service does not represent a forensic examination or evidence-handling agreement.</p>
      </div>
    </section>
    <section className="border-t border-card-border bg-card">
      <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-8 sm:py-12 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <h2 className="text-2xl font-bold">Data recovery questions</h2>
          {RECOVERY_CENTER_FAQS.map(item => <details key={item.question} className="border-b border-card-border py-4"><summary className="cursor-pointer font-semibold">{item.question}</summary><p className="mt-3 text-sm leading-relaxed text-muted">{item.answer}</p></details>)}
        </div>
        <div id="track-recovery" className="scroll-mt-24 rounded-2xl border border-card-border bg-background p-5 sm:p-7">
          <h2 className="text-xl font-bold">Already submitted a device?</h2><p className="mt-2 text-sm text-muted">Track your accepted recovery using your repair ticket when tracking is enabled. We will confirm the result separately.</p><RepairStatusActions/>
          <div className="mt-6 border-t border-card-border pt-4"><Button href={repairRequestHref("data-recovery")}>Request an evaluation</Button></div>
        </div>
      </div>
    </section>
  <RepairAnswerSection items={answersFor("Data recovery")} />
</article>;
}
