import Link from "next/link";

const placeId = "ChIJv-pg9NL30kwRMtoUjwgJiQM";

export const googleReviewUrl = "https://search.google.com/local/writereview?placeid=" + placeId;
export const googleProfileUrl = "https://www.google.com/maps/search/?api=1&query=PixelNation%20Emporia%20Kansas&query_place_id=" + placeId;

export function ReviewLinks() {
  return (
    <a
      className="inline-flex min-h-11 items-center justify-center rounded-lg bg-accent px-5 text-sm font-bold text-background hover:bg-accent-hover"
      href={googleReviewUrl}
      data-review-link="true"
      target="_blank"
      rel="noopener noreferrer"
    >
      Leave a review
    </a>
  );
}

const highlights = [
  {
    topic: "Controller stick drift repair",
    excerpt: "The service and time done was well worth the wait",
  },
  {
    topic: "Trading cards",
    excerpt: "a great selection of singles",
  },
];

export function TestimonialsSection() {
  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      className="scroll-mt-24 border-y border-white/10 bg-card"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-8 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-accent-secondary">
              Customer feedback
            </p>
            <h2 id="reviews-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              What our customers say
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a href={googleProfileUrl} data-review-link="true" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-lg border border-card-border px-4 font-semibold text-accent underline underline-offset-4">Read reviews on Google</a>
            <ReviewLinks />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {highlights.map(({ topic, excerpt }) => (
            <figure key={topic} className="rounded-xl border border-white/15 bg-background p-5 sm:p-6">
              <figcaption className="mb-3 text-sm font-semibold text-accent-secondary">
                {topic}
              </figcaption>
              <blockquote className="text-lg leading-relaxed sm:text-xl">
                “{excerpt}”
              </blockquote>
            </figure>
          ))}
        </div>
        <p className="text-sm leading-relaxed text-muted">These are selected excerpts, not a live rating or a verified transaction count. Visit our Google profile to read the full range of feedback. Honest reviews are welcome, whether your experience was positive or negative.</p>
        <Link className="inline-flex min-h-11 w-fit items-center font-semibold text-accent underline underline-offset-4" href="/why-choose-pixelnation#repair-evidence">See repair photos and our repair process →</Link>
      </div>
    </section>
  );
}
