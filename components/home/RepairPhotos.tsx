"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { PS5_HDMI_PHOTOS, PS5_HDMI_PATH } from "@/lib/console-hdmi";

export function RepairPhotos() {
  const [index, setIndex] = useState(1);
  const {src, width, height, alt, caption} = PS5_HDMI_PHOTOS[index];
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-9 sm:py-14 lg:grid-cols-[2fr_3fr] lg:gap-12" aria-labelledby="bench-title">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-accent-secondary">From our repair bench</p>
        <h2 id="bench-title" className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">A PS5 with no picture</h2>
        <p className="mt-4 leading-relaxed text-muted">This PlayStation 5 came in with a damaged HDMI port. We removed the old connector, prepared the pads on the board and soldered a new port in place.</p>
        <div className="mt-3 flex flex-wrap gap-x-5"><Link href={PS5_HDMI_PATH} className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">See PS5 HDMI repair details →</Link><Link href="/repair-bench" className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">Explore repair breakdowns →</Link></div>
      </div>
      <div>
        <div role="group" aria-label="Select repair photo" className="mb-3 flex gap-1 rounded-xl bg-card p-1">
          {["Before & after", "Under the microscope"].map((label,i) => (
            <button key={label} type="button" aria-pressed={index===1-i} onClick={()=>setIndex(1-i)}
              className="min-h-11 flex-1 cursor-pointer rounded-lg px-2 text-sm font-semibold text-muted aria-pressed:bg-accent aria-pressed:text-background">{label}</button>
          ))}
        </div>
        <figure>
          <a href={src} target="_blank" rel="noopener noreferrer" aria-label={"Open full-size photo. "+alt}>
            <Image src={src} alt={alt} width={width} height={height} sizes="(min-width:1024px) 620px, 95vw" className="aspect-[3/2] w-full rounded-xl border border-white/15 bg-black object-contain" />
          </a>
          <figcaption aria-live="polite" className="mt-2 text-sm leading-relaxed text-muted">{caption}</figcaption>
        </figure>
      </div>
    </section>
  );
}
