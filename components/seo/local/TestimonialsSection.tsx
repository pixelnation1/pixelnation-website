import Link from "next/link";

const placeId = "ChIJv-pg9NL30kwRMtoUjwgJiQM";
const listing = "https://www.google.com/maps/search/?api=1&query=PixelNation+Emporia+KS&query_place_id=" + placeId;

export function ReviewLinks() {
  return (
    <div className="flex flex-wrap gap-x-5 text-sm font-semibold">
      <a className="inline-flex min-h-11 items-center text-accent-secondary underline underline-offset-4"
        href={listing} target="_blank" rel="noopener noreferrer">Read reviews on Google ↗</a>
      <a className="inline-flex min-h-11 items-center text-muted underline underline-offset-4"
        href={"https://search.google.com/local/writereview?placeid=" + placeId}
        target="_blank" rel="noopener noreferrer">Leave a review ↗</a>
    </div>
  );
}

// Shop-wide feedback. Never assign a reviewer to a particular city or service page.
export function TestimonialsSection() {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-24 border-y border-white/10 bg-card">
      <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-8 sm:py-12 lg:grid-cols-[3fr_2fr] lg:gap-12">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-accent-secondary">Customer feedback</p>
          <h2 id="reviews-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Controller stick drift</h2>
          <p className="mt-3 max-w-xl leading-relaxed text-muted">
            One customer brought in controllers that moved on their own. After the repair, they reported that the controllers worked well again and that the result was worth the wait.
          </p>
          <p className="mt-3 text-xs text-muted">Summary of one Google review for PixelNation in Emporia</p>
          <ReviewLinks />
        </div>
        <div className="border-t border-white/15 pt-5 lg:border-l lg:border-t-0 lg:pl-9 lg:pt-0">
          <h3 className="text-xl font-semibold">Have a repair in mind?</h3>
          <p className="my-3 text-sm leading-relaxed text-muted">Check prices by model or tell us what happened. You can see listed prices before entering your contact details.</p>
          <Link className="inline-flex min-h-12 items-center rounded-lg bg-accent px-5 font-bold text-background hover:bg-accent-hover" href="/start-repair">
            Start a repair →
          </Link>
        </div>
      </div>
    </section>
  );
}
