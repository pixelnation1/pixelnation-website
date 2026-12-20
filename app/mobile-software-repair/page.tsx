import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { PageStructuredData } from "@/components/seo/PageStructuredData";
import { createPageMetadata } from "@/lib/seo/metadata";
import { MOBILE_SOFTWARE_PATH, MOBILE_SOFTWARE_SERVICES, SOFTWARE_FAQ, SOFTWARE_PRICING_NOTE, mobileSoftwareRequestHref, servicePrice } from "@/lib/mobile-software";
import { SITE } from "@/lib/site";
const title="Android Software, Data & Network Repair";
const groups = [
  { id: "locked-out", key: "Owner account assistance", title: "Account recovery & device setup" },
  { id: "software", key: "Diagnostics & recovery", title: "Advanced software repair" },
  { id: "network", key: "Network & device checks", title: "Network & connectivity" },
  { id: "imei", key: "IMEI & device identity", title: "IMEI & device identity recovery" },
  { id: "data", key: "Data & refurbishment", title: "Data & refurbishment services" },
] as const;
const description="Android software repair, forgotten password assistance, failed updates, cellular network diagnostics, original IMEI recovery, data backup, transfers and refurbishment in Emporia, Kansas. Browse services and starting prices.";
export const metadata=createPageMetadata({title:title+" in Emporia, KS | PixelNation",description,path:MOBILE_SOFTWARE_PATH,titleAbsolute:true,noIndex:process.env.VERCEL_ENV!=="production"});
const breadcrumbs=[{name:"Home",path:"/"},{name:"Repair services",path:"/repairs"},{name:title,path:MOBILE_SOFTWARE_PATH}];
export default function MobileSoftwarePage(){return <article>
  <PageStructuredData breadcrumbs={breadcrumbs} service={{name:title,description,serviceType:title,path:MOBILE_SOFTWARE_PATH}} faq={SOFTWARE_FAQ}/>
  <header className="border-b border-card-border bg-gradient-to-br from-accent-secondary-muted via-background to-card"><div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-9 sm:py-14 lg:grid-cols-[1.2fr_0.8fr]">
    <div><Breadcrumbs items={breadcrumbs}/><h1 className="text-3xl font-bold tracking-tight sm:text-5xl">Android software, data &amp; network repair</h1><p className="mt-4 text-lg leading-relaxed text-muted">Locked out of your phone? Stuck on the startup screen? Lost your cell signal or need to move your files to a new phone? We’ll help you find the right service.</p><p className="mt-3 font-semibold text-accent-secondary">Software diagnostics from $29.99 · Emporia, KS</p><div className="cta-group mt-5"><Button href={mobileSoftwareRequestHref()}>Request software repair</Button><Button href="#services" variant="secondary">View services & pricing</Button></div></div>
    <Image src="/images/repair-photos/phone-disassembly.webp" alt="Smartphone on an electronics repair bench" width={640} height={420} priority sizes="(min-width: 1024px) 460px, 92vw" className="aspect-[16/10] w-full rounded-2xl border border-card-border object-cover"/>
  </div></header>
  <div className="mx-auto max-w-6xl space-y-10 px-4 py-9 sm:py-12">
    <section id="services" className="scroll-mt-24">
      {process.env.VERCEL_ENV !== "production" && <p className="mb-6 rounded-lg border border-accent-secondary/40 bg-card px-4 py-3 text-sm text-muted"><strong className="text-foreground">Preview only.</strong> Proposed services and prices for review; availability still needs confirmation. Requests are simulations, not live bookings.</p>}
      <div className="max-w-3xl">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Services &amp; pricing</h2>
        <p className="mt-2 text-muted">Choose the problem that best describes your phone. {SOFTWARE_PRICING_NOTE}</p>
      </div>
      <nav aria-label="Service categories" className="mt-5 flex flex-wrap gap-2">
        {groups.map(group => <a key={group.id} href={"#" + group.id} className="inline-flex min-h-11 items-center rounded-full border border-card-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition hover:border-accent-secondary hover:text-accent">{group.title}</a>)}
      </nav>
      <div className="mt-7 space-y-8">
        {groups.map(group => <section key={group.id} id={group.id} className="scroll-mt-24 overflow-hidden rounded-2xl border border-card-border bg-card">
          <div className="border-b border-card-border bg-accent-secondary-muted px-4 py-4 sm:px-6">
            <h3 className="text-lg font-bold sm:text-xl">{group.title}</h3>
            {group.id === "imei" && <p className="mt-1 text-sm leading-relaxed text-muted">An IMEI is your phone’s unique network identification number. We only evaluate recovery of its verified original identity.</p>}
          </div>
          <ul className="divide-y divide-card-border">
            {MOBILE_SOFTWARE_SERVICES.filter(s => s.group === group.key).map(s => <li key={s.slug} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-2 px-4 py-4 sm:px-6 sm:py-5 lg:grid-cols-[minmax(0,1fr)_10rem_10rem] lg:items-center lg:gap-6">
              <div className="min-w-0">
                <h4 className="font-semibold leading-snug">{s.name}</h4>
                <p className="mt-1 text-sm leading-relaxed text-muted">{s.description}</p>
              </div>
              <div className="text-right lg:text-left">
                {s.price !== null && <span className="block text-xs font-medium text-muted">Starting at</span>}
                <span className="block text-base font-bold tabular-nums text-accent sm:text-lg">{servicePrice(s)}</span>
              </div>
              <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1 lg:col-span-1 lg:flex-col lg:items-stretch lg:gap-1">
                <Link href={mobileSoftwareRequestHref(s.slug)} aria-label={"Request " + s.name} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background transition hover:bg-accent-hover">Request quote</Link>
                <Link href={MOBILE_SOFTWARE_PATH + "/" + s.slug} aria-label={"Read about " + s.name} className="inline-flex min-h-11 items-center justify-center text-sm font-semibold text-accent-secondary hover:underline">Details →</Link>
              </div>
            </li>)}
          </ul>
        </section>)}
      </div>
      <p className="mt-5 rounded-xl border border-card-border bg-card px-4 py-4 text-sm leading-relaxed text-muted"><strong className="text-foreground">Not sure which repair you need?</strong> Start with <Link href={mobileSoftwareRequestHref("diagnostics")} className="font-semibold text-accent underline">Android software diagnostics ($29.99)</Link>. We’ll explain what’s wrong and get your approval before starting the repair.</p>
    </section>
    <section className="grid gap-5 lg:grid-cols-2"><div className="rounded-2xl border border-card-border bg-card p-6"><h2 className="text-2xl font-bold">Supported device evaluation</h2><p className="mt-3 text-muted">Samsung Galaxy, Google Pixel, Motorola, OnePlus, Xiaomi and other Android phones or tablets. Not all models or security versions qualify. We check your exact device first.</p><p className="mt-4 text-sm text-muted">Need hardware repair? <Link href="/phone-repair" className="font-semibold text-accent underline">View phone repair</Link>.</p></div><div className="rounded-2xl border border-card-border bg-card p-6"><h2 className="text-2xl font-bold">Your data comes first</h2><p className="mt-3 text-muted">We ask whether your files must be preserved before recommending work. Password recovery and data recovery are not guaranteed. For account-related requests, bring identification and proof of ownership.</p><p className="mt-4 text-sm text-muted">Important files? <Link href="/data-recovery/android" className="font-semibold text-accent underline">Explore Android data recovery</Link>.</p></div></section>
    <section><h2 className="text-2xl font-bold">How it works</h2><ol className="mt-4 grid gap-3 md:grid-cols-3">{["Choose a service and tell us the model and symptoms.","We review eligibility, data preferences and provide a quote.","After your separate approval, we perform supported work and verify the result."].map((step,i)=><li key={step} className="rounded-xl border border-card-border bg-card p-5"><span className="text-sm font-semibold text-accent-secondary">Step {i+1}</span><p className="mt-2">{step}</p></li>)}</ol></section>
    <section><h2 className="text-2xl font-bold">Frequently asked questions</h2>{SOFTWARE_FAQ.map(q=><details key={q.question} className="border-b border-card-border py-4"><summary className="cursor-pointer font-semibold">{q.question}</summary><p className="mt-2 leading-relaxed text-muted">{q.answer}</p></details>)}</section>
    <section className="rounded-2xl border border-card-border bg-card p-6"><h2 className="text-2xl font-bold">Ready to tell us what's wrong?</h2><p className="mt-2 text-muted">Visit us in Emporia or request mail-in service before shipping.</p><div className="cta-group mt-5"><Button href={mobileSoftwareRequestHref()}>Start a repair request</Button><Button href={SITE.phoneHref} variant="secondary">Call {SITE.phone}</Button></div></section>
  </div></article>}
