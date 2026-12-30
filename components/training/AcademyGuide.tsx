import Link from "next/link";
import type { ReactNode } from "react";
import { SITE } from "@/lib/site";

const pages = [
  ["/training/workshops", "Community workshops"],
  ["/training/workshops/student", "My workshops"],
  ["/training/about", "About the Academy"],
  ["/training/why-us", "Why PixelNation"],
  ["/training/faq", "Student FAQs"],
  ["/training/policies", "Payments & refunds"],
  ["/privacy-policy#academy", "Student privacy"],
] as const;

export function AcademyNav({ current }: { current?: string }) {
  return (
    <nav aria-label="Academy guide" className="border-y border-card-border bg-card">
      <div className="mx-auto flex max-w-6xl flex-wrap gap-x-6 px-4 py-2">
        {pages.map(([href, text]) => (
          <Link key={href} href={href} aria-current={href === current ? "page" : undefined}
            className="inline-flex min-h-11 items-center text-sm font-semibold hover:underline aria-[current=page]:text-accent-secondary aria-[current=page]:underline underline-offset-4">
            {text}
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function AcademyGuide({ path, title, intro, children }: {
  path: string; title: string; intro: string; children: ReactNode;
}) {
  return (
    <article>
      <header className="bg-gradient-to-br from-card via-background to-accent-secondary-muted">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
          <Link href="/training" className="text-sm font-semibold text-accent-secondary hover:underline">← PixelNation Repair Academy</Link>
          <h1 className="mt-5 max-w-4xl text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{intro}</p>
        </div>
      </header>
      <AcademyNav current={path} />
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10">
        {children}
        <footer className="flex flex-wrap items-center justify-between gap-5 border-t border-card-border pt-7">
          <Link className="rounded-xl bg-accent px-5 py-3 font-bold text-background hover:bg-accent-hover" href="/training-courses#schedule">See dates and tuition →</Link>
          <p className="text-sm">Questions? <a className="underline" href={SITE.emailHref}>{SITE.email}</a> or <a className="underline" href={SITE.phoneHref}>{SITE.phone}</a></p>
        </footer>
      </div>
    </article>
  );
}
