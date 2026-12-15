import Image from "next/image";
import type { BenchPhoto as BenchPhotoData } from "@/lib/repair-bench";

export function PhotoCredit({ photo }: { photo: BenchPhotoData }) {
  return <span>Illustrative image by <a className="text-accent-secondary underline" href={photo.source} target="_blank" rel="noopener noreferrer">{photo.creator} · Wikimedia Commons</a>{" · "}<a className="text-accent-secondary underline" href={photo.licenseUrl} target="_blank" rel="noopener noreferrer">{photo.license}</a>. Resized for display.</span>;
}

export function BenchPhoto({ photo, compact = false }: { photo: BenchPhotoData; compact?: boolean }) {
  return <figure className="min-w-0 overflow-hidden rounded-xl border border-card-border bg-card">
    <Image src={photo.url} alt={photo.alt} width={photo.width} height={photo.height} sizes={compact ? "(min-width: 1024px) 360px, (min-width: 640px) 48vw, 92vw" : "(min-width: 1024px) 740px, 92vw"} className={compact ? "aspect-video w-full object-contain bg-background" : "max-h-[490px] w-full object-contain bg-background"}/>
    <figcaption className="px-4 py-3 text-xs leading-relaxed text-muted">{!compact && <span className="mb-1 block text-sm">{photo.caption}</span>}<PhotoCredit photo={photo}/></figcaption>
  </figure>;
}
