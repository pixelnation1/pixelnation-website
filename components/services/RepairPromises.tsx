const steps = [
  {
    title: "You approve the quote",
    body: "We explain the cost and ask before doing additional work.",
    path: "M7 3h10v4H7z M7 5H4v16h16V5h-3 M8 14l3 3 5-6",
  },
  {
    title: "Know when to expect it",
    body: "After inspection, we estimate timing based on the repair and parts.",
    path: "M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 7v5l4 2",
  },
  {
    title: "Warranty explained up front",
    body: "Coverage varies by repair and device condition. We explain what applies to yours.",
    path: "M12 2l8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5z M8 12l3 3 5-6",
  },
];

export function RepairPromises() {
  return (
    <section aria-label="What to expect from your repair" className="border-y border-white/10 bg-card">
      <ul className="mx-auto grid max-w-6xl gap-5 px-4 py-6 md:grid-cols-3 md:gap-8 md:py-8">
        {steps.map(({ title, body, path }) => (
          <li key={title} className="flex items-start gap-3">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
              className="shrink-0 text-accent-secondary"><path d={path} /></svg>
            <div>
              <h2 className="font-bold">{title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
