import { CANONICAL_ORIGIN } from "@/lib/seo/site-seo";

// Keep contact details and delivery credentials off preview deployments.
export function PreviewNotice({ path }: { path: string }) {
  return (
    <div className="rounded-xl border border-card-border bg-card p-5">
      <p className="mb-4 text-muted">
        This is a preview. Continue to PixelNation’s live site to enter your
        contact details and send your request.
      </p>
      <a
        className="inline-flex min-h-11 items-center rounded-lg bg-accent px-5 py-3 font-semibold text-background"
        href={CANONICAL_ORIGIN + path}
      >
        Continue to PixelNation →
      </a>
    </div>
  );
}
