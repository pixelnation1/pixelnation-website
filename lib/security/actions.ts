import { normalizeSender, type SenderKind } from "@/lib/security/types";
export type SecurityAction = { action: "review" | "reopen" | "disable_rule"; id: string } | { action: "add_rule"; kind: SenderKind; value: string };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function parseSecurityAction(body:unknown): SecurityAction | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const p = body as Record<string,unknown>;
  if (p.action === "review" || p.action === "reopen" || p.action === "disable_rule") {
    return typeof p.id === "string" && uuid.test(p.id) ? {action:p.action,id:p.id} : null;
  }
  if (p.action === "add_rule" && (p.kind === "email" || p.kind === "phone") && typeof p.value === "string" && p.value.length <= 254) {
    const value = normalizeSender(p.kind,p.value);
    return value ? {action:p.action,kind:p.kind,value} : null;
  }
  return null;
}
