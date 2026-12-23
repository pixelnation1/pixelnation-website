import { makeSlug, validateBlogInput } from "@/lib/blog/editor";

export const prompts = [
  ["title", "Title including the device and fault"],
  ["symptom", "What came in"],
  ["test", "How we tested it"],
  ["finding", "What we found"],
  ["work", "What we did"],
  ["result", "Outcome and verification"],
  ["lesson", "What technicians can learn"],
] as const;

export function caseDraft(family: string, fields: Record<string, unknown>, reference: string) {
  const values = prompts.map(([key, label]) => {
    const raw = fields[key];
    const value = typeof raw === "string" ? raw.normalize("NFKC").trim() : "";
    const max = key === "title" ? 90 : key === "symptom" ? 380 : 1500;
    if (value.length < 8 || value.length > max) throw new Error(label + " needs 8–" + max + " characters.");
    if (/@|https?:|www\.|(?:\d[\s.()+-]*){7}|\b(?:imei|serial|password|passcode|ticket|rf-[a-z0-9]{5})\b|\b(?=\w*\d)[a-z0-9]{12,}\b/i.test(value)
      || (reference.length >= 4 && value.toLowerCase().includes(reference.toLowerCase())))
      throw new Error("Check “" + label + "” for identifying information.");
    return value;
  });
  const [title, symptom] = values;
  return validateBlogInput({
    title, slug: makeSlug(title), category: "Behind the Bench", description: symptom,
    image: "/images/repair-photos/microscope-repair-bench.webp", imageAlt: "Illustrative microscope workstation for board repair",
    intro: symptom, featured: false, keywords: ["repair-case-study", family + " repair", "Emporia Kansas"],
    sections: prompts.slice(2).map(([,heading], i) => ({heading, paragraphs:[values[i+2]]})),
    cta: {href:"/start-repair", label:"Request a second opinion", title:"Seeing similar symptoms?",
      description:"Tell our Emporia team what happened and what you’ve already tried. Each device needs its own diagnosis."},
  }, true);
}
