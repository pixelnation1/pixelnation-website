import { REPAIR_TRACK_REGISTRATION_POLICIES } from "@/lib/training-courses-page";
import { SITE } from "@/lib/site";

export function RepairTrackPolicies() {
  return (
    <div className="space-y-5">
      <p className="rounded-xl border border-accent-secondary/40 bg-accent-secondary-muted p-5 text-sm font-medium text-foreground">
        {REPAIR_TRACK_REGISTRATION_POLICIES.paymentNotice}
      </p>
      <div className="grid gap-4 lg:grid-cols-3">
        {REPAIR_TRACK_REGISTRATION_POLICIES.sections.map(section => (
          <article key={section.title} className="rounded-2xl border border-card-border bg-card p-5">
            <h3 className="text-lg font-bold text-foreground">{section.title}</h3>
            <div className="mt-3 space-y-3">{section.paragraphs.map(paragraph => <p key={paragraph} className="text-sm leading-relaxed text-muted">{paragraph}</p>)}</div>
          </article>
        ))}
      </div>
      <p className="text-sm text-muted">Questions? Call <a className="font-semibold text-accent-secondary hover:underline" href={SITE.phoneHref}>{SITE.phone}</a> or email <a className="font-semibold text-accent-secondary hover:underline" href={SITE.emailHref}>{SITE.email}</a>.</p>
    </div>
  );
}
