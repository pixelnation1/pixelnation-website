import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireSecurityOwner } from "@/lib/security/auth";
import type { ReviewEntry, SenderRule, AuditEntry, SecuritySnapshot } from "@/lib/security/types";

export async function loadSecuritySnapshot(): Promise<SecuritySnapshot> {
  await requireSecurityOwner();
  const db = createSupabaseAdminClient();
  const [reviews, rules, audit] = await Promise.all([
    db.from("pn_contact_review").select("id,inquiry_id,received_at,name,email,phone,service,message,client_ip,user_agent,reason,pn_security_review_state(status,updated_at)").order("received_at",{ascending:false}).limit(100),
    db.from("pn_security_sender_rules").select("id,kind,value,active,created_at").order("created_at",{ascending:false}).limit(200),
    db.from("pn_security_audit").select("id,occurred_at,action,target_id").order("occurred_at",{ascending:false}).limit(30),
  ]);
  if (reviews.error || rules.error || audit.error) throw new Error("Security data unavailable");
  const entries = (reviews.data ?? []).map(row => {
    const {pn_security_review_state: state, ...record} = row;
    const s = Array.isArray(state) ? state[0] : state;
    return {...record,status:s?.status === "reviewed" ? "reviewed" : "new",updated_at:s?.updated_at ?? null} as ReviewEntry;
  });
  return {reviews:entries,rules:(rules.data ?? []) as SenderRule[],audit:(audit.data ?? []) as AuditEntry[]};
}
