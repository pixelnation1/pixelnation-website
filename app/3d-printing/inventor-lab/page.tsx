import Link from "next/link";
import { getAuthContext } from "@/lib/communities/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createPageMetadata } from "@/lib/seo/metadata";
import {
  path,
  publicCols,
  ref,
  windows,
  services,
} from "@/lib/inventor/catalog";
import Wizard from "./Wizard";
import s from "./lab.module.css";
export const dynamic = "force-dynamic";
export const metadata = createPageMetadata({
  path,
  title: "Inventor Lab | Custom 3D Design & Prototyping in Emporia, KS",
  description:
    "Request a free 15-minute introduction at PixelNation in Emporia. Explore paid CAD design, replacement covers, 3D printing and fit prototypes.",
});
const faq = [
  [
    "How much does a prototype cost?",
    "A simple first prototype starts at $219.99. One print, a fit review, up to 150 g of standard material, six printer hours and 2½ staff hours are included. We review larger builds separately.",
  ],
  [
    "Can I start without a file?",
    "Yes. Choose a project type and tell us its use. For an original invention, request a private review first. Keep unpublished details, files and patent information off this form.",
  ],
  [
    "What can’t you make?",
    "We decline medical, child-use, safety-critical, structural, food-contact, pressurized, mains electrical and high-heat work during this pilot.",
  ],
  [
    "Who owns the design?",
    "You keep your existing rights. Physical prints, commercial file permissions and copyright transfers are separate choices for a later written agreement. This inquiry transfers no rights.",
  ],
  [
    "Is my appointment booked?",
    "Times are preferences until the shop confirms. Check your private code or account before visiting 22 E. 5th Ave, Emporia, KS 66801. Call 620-779-7158 to change or cancel.",
  ],
  [
    "How do you handle inquiries?",
    "Assigned staff use your contact information and selections to review the request and respond. Inquiry records and optional models expire after 30 days unless held for review or legal reasons. Ask the shop about deletion. No marketing consent or payment is requested.",
  ],
];
export default async function Lab() {
  const ctx = await getAuthContext().catch(() => null);
  const member = ctx?.profile.accountStatus === "active" ? ctx.user : null;
  const recent = member
    ? await createSupabaseAdminClient()
        .from("inventor_inquiries")
        .select(publicCols)
        .eq("owner_id", member.id)
        .gt("expires_at", new Date().toISOString())
        .order("created_at", { ascending: false })
        .limit(12)
    : null;
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "PixelNation Inventor Lab",
      url: "https://www.pixelnation.co" + path,
      serviceType: "3D design and prototyping",
      areaServed: "Emporia, Kansas",
      provider: {
        "@type": "LocalBusiness",
        name: "PixelNation",
        telephone: "+16207797158",
        address: {
          "@type": "PostalAddress",
          streetAddress: "22 E. 5th Ave",
          addressLocality: "Emporia",
          addressRegion: "KS",
          postalCode: "66801",
          addressCountry: "US",
        },
      },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Design and print services",
        itemListElement: services.map((x) => ({
          "@type": "Offer",
          name: x.name,
          description: x.detail,
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map(([name, text]) => ({
        "@type": "Question",
        name,
        acceptedAnswer: { "@type": "Answer", text },
      })),
    },
  ];
  return (
    <div className={s.lab}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <nav>
        <Link href="/3d-printing">← 3D Print Lab</Link>
        <a href="#track">Track a request</a>
      </nav>
      <header>
        <div>
          <small>PIXELNATION &nbsp; / &nbsp; EMPORIA, KS</small>
          <h1>Inventor Lab</h1>
          <p>
            Need a cover that fits, a stand for your counter or a first
            prototype? Start with a free 15-minute conversation. We charge for
            design, prototyping and printing.
          </p>
          <a className={s.cta} href="#start">
            Plan my project →
          </a>{" "}
          <a href="#questions">How it works</a>
        </div>
        <aside aria-label="Example project">
          <div aria-hidden="true" className={s.cube}>
            <i />
            <i />
            <i />
          </div>
          <small>LOCAL PICKUP</small>
          <b>22 E. 5th Ave</b>
          <a href="tel:+16207797158">620-779-7158</a>
        </aside>
      </header>
      {member && (
        <section>
          <h2>My inquiries</h2>
          {recent?.error
            ? "Unable to load requests right now."
            : recent?.data?.length
              ? recent.data.map((x) => (
                  <p key={x.id}>
                    <b>
                      {ref(x.id)} · {x.kind}
                    </b>{" "}
                    — {x.stage}{" "}
                    {x.window_ct && x.stage === "Confirmed" ? x.window_ct : ""}{" "}
                    {x.nda ? " · Private review requested" : ""}
                  </p>
                ))
              : "No current requests linked to your account."}
        </section>
      )}
      <Wizard
        email={member?.email || ""}
        verified={!!member?.email_confirmed_at}
        slots={windows()}
      />
      <section id="questions">
        <small>BEFORE YOU VISIT</small>
        <h2>From inquiry to fit check</h2>
        <p>
          Choose a service. Request a time. Check for confirmation before
          visiting. Any paid work would require separate written approval.
        </p>
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
