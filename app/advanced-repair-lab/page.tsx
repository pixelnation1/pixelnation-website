import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { createPageMetadata } from "@/lib/seo/metadata";
import { getPublishedBlogPosts } from "@/lib/blog/store";

export const dynamic = "force-dynamic";

export const metadata = createPageMetadata({
  path: "/advanced-repair-lab",
  title: "Advanced Repair Lab in Emporia, Kansas | PixelNation",
  titleAbsolute: true,
  description: "Get a second opinion on damaged circuit boards, failed console repairs and devices with important data. Visit Emporia or request mail-in service.",
});

const services = [
  ["Board repair", "A laptop stopped powering on after a spill. We look for corrosion, shorts and damaged components before recommending a replacement board.", "/board-repair"],
  ["Console repairs", "An HDMI port was replaced but the screen is still black. We can inspect the pads, traces and video circuit for damage beyond the connector.", "/console-repair"],
  ["Data recovery", "A dead phone holds the only copy of your photos. Tell us which files matter so we can assess recovery options before any reset or replacement.", "/data-recovery"],
];

export default async function AdvancedRepairLab() {
  const cases = (await getPublishedBlogPosts().catch(() => []))
    .filter(post => post.keywords.includes("repair-case-study"));
  return <article>
    <header className="border-b border-card-border bg-gradient-to-br from-accent-secondary-muted via-background to-card">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-12 lg:grid-cols-2 lg:py-20">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-accent-secondary">PixelNation · Emporia, Kansas</p>
          <h1 className="mt-4 text-5xl font-bold tracking-tight sm:text-6xl">Advanced Repair Lab</h1>
          <p className="mt-5 text-xl">Been told your device can’t be fixed?</p>
          <p className="mt-3 leading-relaxed text-muted">Bring us the hard ones. We take a second look at phones, computers and consoles, including devices another shop has already worked on.</p>
          <div className="cta-group mt-6"><Button href="/start-repair">Request a second opinion</Button><Button href="/mail-in-repair" variant="secondary">Mail in a device</Button></div>
        </div>
        <Image src="/images/repair-photos/microscope-repair-bench.webp" alt="Illustration of a microscope workstation for circuit board repair" width={800} height={560} priority sizes="(min-width: 1024px) 540px, 95vw" className="aspect-[4/3] w-full rounded-2xl border border-card-border object-cover" />
      </div>
    </header>
    <div className="mx-auto max-w-6xl space-y-12 px-5 py-12">
      <section>
        <h2 className="text-3xl font-bold">What we investigate</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">{services.map(([title, copy, href]) =>
          <Link key={href} href={href} className="rounded-xl border border-card-border bg-card p-6 hover:border-accent">
            <h3 className="text-xl font-bold text-accent-secondary">{title} ↗</h3><p className="mt-3 leading-relaxed text-muted">{copy}</p>
          </Link>)}</div>
      </section>
      <section className="grid gap-6 rounded-2xl border border-card-border bg-card p-6 md:grid-cols-2 sm:p-8">
        <div><h2 className="text-2xl font-bold">Before you drive to Emporia</h2>
          <p className="mt-3 leading-relaxed text-muted">Send the model, what happened, what’s already been tried and whether saving your data comes first. Leave passwords and passcodes out. Ask us to confirm timing and diagnostic costs before you travel. Repair and recovery depend on the damage.</p></div>
        <div><h2 className="text-2xl font-bold">Own a repair shop?</h2>
          <p className="mt-3 leading-relaxed text-muted">Send the jobs that need microscope work. Include the tests you’ve run and any parts you’ve changed so we know where to start.</p>
          <Link className="mt-4 inline-block font-semibold text-accent-secondary underline" href="/repair-partners">Discuss a shop referral →</Link></div>
      </section>
      <section id="cases">
        {cases.length > 0 && <><h2 className="text-3xl font-bold">Repair case studies</h2>
          <div className="my-6 grid gap-4 md:grid-cols-2">{cases.map(post =>
            <Link className="rounded-xl border border-card-border p-5 hover:border-accent" key={post.slug} href={"/blog/"+post.slug}>
              <h3 className="text-xl font-bold">{post.title} →</h3><p className="mt-2 text-muted">{post.description}</p>
            </Link>)}</div></>}
        <h2 className="text-2xl font-bold">Learn how we diagnose faults</h2>
        <p className="mt-2 text-muted">Walk through common failures with our illustrated examples.</p>
        <Link href="/repair-bench" className="mt-3 inline-block font-semibold text-accent-secondary underline">Explore the repair bench →</Link>
      </section>
    </div>
  </article>;
}
