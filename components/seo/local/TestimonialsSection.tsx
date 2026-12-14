const placeId = "ChIJv-pg9NL30kwRMtoUjwgJiQM";

export function ReviewLinks() {
  return (
    <a
      className="inline-flex min-h-11 items-center justify-center rounded-lg bg-accent px-5 text-sm font-bold text-background hover:bg-accent-hover"
      href={"https://search.google.com/local/writereview?placeid=" + placeId}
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
              Selected Google reviews
            </p>
            <h2 id="reviews-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              What our customers say
            </h2>
          </div>
          <ReviewLinks />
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
      </div>
    </section>
  );
}
