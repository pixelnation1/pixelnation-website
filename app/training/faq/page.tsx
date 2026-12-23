import Link from "next/link";
import { AcademyGuide } from "@/components/training/AcademyGuide";
import { TRAINING_FAQ_GROUPS } from "@/lib/faq/categories/training";
import { createPageMetadata } from "@/lib/seo/metadata";

const path = "/training/faq";
export const metadata = createPageMetadata({
  path, title: "Repair Academy student FAQs",
  description: "Find answers about course placement, bench equipment, travel to Emporia, deposits, cancellations and student privacy.",
});

export default function StudentQuestions() {
  return (
    <AcademyGuide path={path} title="Student questions"
      intro="Choose a topic for details about our public repair classes in Emporia.">
      <nav aria-label="Question topics" className="flex flex-wrap gap-3">
        {TRAINING_FAQ_GROUPS.map(group => (
          <a key={group.id} className="rounded-xl border border-card-border px-4 py-3 text-sm font-semibold hover:border-accent" href={"#" + group.id}>{group.title}</a>
        ))}
      </nav>
      {TRAINING_FAQ_GROUPS.map(group => (
        <section key={group.id} id={group.id} className="scroll-mt-28">
          <h2 className="mb-4 text-2xl font-bold">{group.title}</h2>
          <div className="divide-y divide-card-border border-y border-card-border">
            {group.items.map(item => (
              <details key={item.question} className="group open:bg-card">
                <summary className="cursor-pointer px-3 py-5 font-semibold marker:text-accent-secondary hover:underline">{item.question}</summary>
                <div className="max-w-3xl px-4 pb-5 leading-relaxed text-muted">
                  <p>{item.answer}</p>
                  {item.links?.map(link => <Link key={link.href} className="mt-3 inline-block font-semibold text-accent-secondary underline" href={link.href}>{link.label}</Link>)}
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}
    </AcademyGuide>
  );
}
