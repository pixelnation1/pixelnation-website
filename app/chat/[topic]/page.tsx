import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ContactForm } from "@/components/contact/ContactForm";
import { PreviewNotice } from "@/components/contact/PreviewNotice";
import { RepairTracker } from "@/components/RepairTracker";
import { pixelDestination } from "@/lib/pixel-links";
import { SITE } from "@/lib/site";

export const metadata = { title: "PixelNation service desk", robots: { index: false }, referrer: "no-referrer" as const };
const topics = {
  question: ["Ask the shop", "If Pixel couldn’t answer, leave the question for our team here. Skip passwords, ticket codes and payment details."],
  status: ["Check your repair", "Use the RF code issued at check-in and the phone or email on the ticket. A website request reference is separate. Keep these details out of chat."],
  callback: ["Request a call", "Tell us what you need and your preferred callback day and time in Central time. The team reviews requests during shop hours. A time is only confirmed when you hear from us."],
  wanted: ["Most Wanted card request", "Tell us the game, card name, set and printing you want. Include a budget or condition preference if useful. Our shop reviews requests before confirming availability. This doesn’t reserve a card."],
} as const;

export default async function ChatTopic({params}:{params:Promise<{topic:string}>}) {
  const {topic}=await params;
  const destination=pixelDestination(topic);
  if(destination) {
    const url=new URL(destination,SITE.domain);
    url.searchParams.set("via","pixel");
    redirect(url.pathname+url.search+url.hash);
  }
  if(!Object.hasOwn(topics,topic)) notFound();
  const key=topic as keyof typeof topics;
  const [title,guide]=topics[key];
  const preview=process.env.VERCEL_ENV==="preview";
  return <div className="mx-auto max-w-2xl px-4 py-8">
    <Link prefetch={false} href="/chat" className="inline-flex min-h-11 items-center text-accent-secondary underline">← Requests and tracking</Link>
    <h1 className="mt-3 text-3xl font-bold">{title}</h1>
    <p className="my-4 leading-relaxed text-muted">{guide}</p>
    <div className="rounded-2xl border border-white/15 bg-card p-4 sm:p-6">
      {key==="status" ? <RepairTracker preview={preview}/> : preview ? <PreviewNotice path={"/chat/"+key}/> : <ContactForm pixelInquiry={key}/>}
    </div>
    {key==="status" && <div className="mt-4 flex flex-wrap gap-x-5 text-accent-secondary">
      <Link prefetch={false} className="inline-flex min-h-11 items-center underline" href="/chat/mail-status">Track mail-in repair</Link>
      <Link prefetch={false} className="inline-flex min-h-11 items-center underline" href="/chat/print-status">Track 3D print</Link>
    </div>}
    <p className="mt-5">Need help? <a className="text-accent underline" href={SITE.phoneHref}>{SITE.phone}</a></p>
  </div>;
}
