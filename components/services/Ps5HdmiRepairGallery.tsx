import Image from "next/image";

import { Section } from "@/components/Section";
import { PS5_HDMI_PHOTOS } from "@/lib/console-hdmi";

export function Ps5HdmiRepairGallery() {
  return (
    <Section id="ps5-hdmi-repair-photos" title="PS5 HDMI port repair before and after">
      <div className="grid gap-6 md:grid-cols-2">
        {PS5_HDMI_PHOTOS.map(({ caption, ...photo }) => (
          <figure key={photo.src} className="overflow-hidden rounded-xl border border-card-border bg-card">
            <a href={photo.src} aria-label={`View full-size photo. ${photo.alt}`} className="block">
              <Image
                {...photo}
                sizes="(max-width: 767px) calc(100vw - 2rem), (max-width: 1152px) 50vw, 560px"
                className="h-auto w-full"
              />
            </a>
            <figcaption className="px-4 py-3 leading-relaxed text-muted">{caption}</figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
