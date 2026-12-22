export type SenderKind = "email" | "phone";
export type ReviewEntry = {
  id: string; inquiry_id: string; received_at: string; name: string; email: string;
  phone: string; service: string; message: string; client_ip: string | null;
  user_agent: string | null; reason: string; status: "new" | "reviewed";
  updated_at?: string | null;
};
export type SenderRule = { id: string; kind: SenderKind; value: string; active: boolean; created_at: string };
export type AuditEntry = { id: string; occurred_at: string; action: string; target_id: string };
export type SecuritySnapshot = { reviews: ReviewEntry[]; rules: SenderRule[]; audit: AuditEntry[] };
export function normalizeSender(kind: SenderKind, input: string): string | null {
  if (kind === "email") {
    const value = input.trim().normalize("NFKC").toLowerCase();
    return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? value : null;
  }
  const value = input.replace(/[^0-9]/g, "").replace(/^1(?=\d{10}$)/, "");
  return /^[0-9]{10}$/.test(value) ? value : null;
}
