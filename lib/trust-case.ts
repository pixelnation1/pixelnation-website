export type TrustCase = { title: string; problem: string; work: string; outcome: string };
const fields = {title:100, problem:500, work:500, outcome:500} as const;
// Conservative screen only. Owner confirmation of consent, evidence and redaction is still required.
export function trustCase(input: unknown): TrustCase | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const record = input as Record<string,unknown>;
  const result: Record<string,string> = {};
  for (const key of Object.keys(fields) as (keyof TrustCase)[]) {
    if (typeof record[key] !== "string") return null;
    const text = record[key].trim();
    if (text.length < (key === "title" ? 3 : 5) || text.length > fields[key] ||
        /[@<>]|https?:\/\/|\b(?:RF|PN)-[a-z0-9-]+\b|\d{6,}|(?:\d[\s().-]*){7,}/i.test(text)) return null;
    result[key]=text;
  }
  return result as TrustCase;
}
