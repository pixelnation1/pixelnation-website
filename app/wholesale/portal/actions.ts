"use server";
import { wholesaleAdmin } from "./access";

import { redirect } from "next/navigation";
import { requireActiveUser } from "@/lib/communities/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { syncRepair } from "@/lib/repairforge";
import { choices, price, type Stage } from "../workflow";

function finish(result: string): never {
  redirect("/wholesale/portal?result=" + result);
}

export async function save(form: FormData) {
  const { user, profile } = await requireActiveUser();
  const admin = await wholesaleAdmin(user.id, profile.appRole);
  const db = createSupabaseAdminClient();
  const field = (key: string) => String(form.get(key) ?? "").trim();
  const action = field("action");
  const shops = () => db.from("wholesale_shops");
  const jobs = () => db.from("wholesale_jobs");

  if (action === "review" && admin) {
    const status = field("status");
    if (!["approved", "declined"].includes(status)) finish("invalid");
    const { data } = await shops()
      .update({ status, reviewed_by: user.id })
      .eq("owner_id", field("owner"))
      .eq("status", "pending")
      .select("owner_id")
      .maybeSingle();
    finish(data ? "saved" : "failed");
  }

  if (action === "apply" && !admin) {
    const shop = field("shop"),
      contact = field("contact"),
      location = field("location");
    const phone = field("phone")
      .replace(/\D/g, "")
      .replace(/^1(?=\d{10}$)/, "");
    if (
      !user.email ||
      !user.email_confirmed_at ||
      phone.length !== 10 ||
      [shop, contact, location].some((v) => v.length < 2 || v.length > 100)
    )
      finish("invalid");
    const { error } = await shops().insert({
      owner_id: user.id,
      shop,
      contact,
      location,
      phone,
      email: user.email,
    });
    finish(error ? "failed" : "saved");
  }

  const owner = admin ? field("owner") : user.id;
  const { data: shop } = await shops()
    .select("*")
    .eq("owner_id", owner)
    .eq("status", "approved")
    .maybeSingle();
  if (!shop) finish("failed");

  if (action === "submit" && !admin) {
    const reference = field("reference"),
      model = field("model"),
      symptoms = field("symptoms");
    if (
      !reference ||
      reference.length > 40 ||
      !model ||
      model.length > 100 ||
      symptoms.length < 5 ||
      symptoms.length > 800 ||
      field("authorized") !== "yes"
    )
      finish("invalid");
    const { data, error } = await jobs()
      .insert({ owner_id: owner, reference, model, symptoms })
      .select("id")
      .single();
    if (!data) finish(error?.code === "23505" ? "duplicate" : "failed");
    await sync(data.id, reference, model, symptoms);
    finish("submitted");
  }

  const { data: job } = await jobs()
    .select("*")
    .eq("owner_id", owner)
    .eq("id", field("id"))
    .maybeSingle();
  if (!job) finish("failed");
  if (action === "label" || action === "removeLabel") {
    if (!admin || job.stage !== "Submitted") finish("failed");
    const labels = db.from("wholesale_labels");
    if (action === "removeLabel") {
      const { error } = await labels.delete().eq("job_id", job.id);
      finish(error ? "failed" : "saved");
    }
    const file = form.get("pdf"),
      tracking = field("tracking");
    if (
      !(file instanceof File) ||
      file.size > 614400 ||
      !/^[-A-Za-z0-9 ]{6,50}$/.test(tracking)
    )
      finish("badLabel");
    const bytes = Buffer.from(await file.arrayBuffer());
    if (
      bytes.subarray(0, 5).toString() !== "%PDF-" ||
      !bytes.subarray(-1024).includes("%%EOF")
    )
      finish("badLabel");
    const { error } = await labels.upsert({
      job_id: job.id,
      pdf: bytes.toString("base64"),
      tracking,
      uploaded_by: user.id,
      created_at: new Date().toISOString(),
    });
    finish(error ? "failed" : "saved");
  }
  if (field("retry") === "retry" && admin && !job.synced) {
    finish(
      (await sync(job.id, job.reference, job.model, job.symptoms))
        ? "saved"
        : "unsynced",
    );
  }

  const stage = field("stage");
  if (
    action !== "move" ||
    job.stage !== field("from") ||
    !choices(job.stage as Stage, admin).includes(stage)
  )
    finish("failed");
  const cents = stage === "Quoted" ? price(field("price")) : job.cents;
  if (stage === "Quoted" && !cents) finish("invalid");
  const note = admin ? field("note") || job.note : job.note;
  if (note && note.length > 300) finish("invalid");
  const { data } = await jobs()
    .update({ stage, cents, note, updated_at: new Date().toISOString() })
    .eq("id", job.id)
    .eq("owner_id", owner)
    .eq("stage", job.stage)
    .select("id")
    .maybeSingle();
  finish(data ? "saved" : "failed");

  async function sync(
    id: string,
    reference: string,
    model: string,
    symptoms: string,
  ) {
    const ok = await syncRepair(id, {
      name: shop!.contact,
      email: shop!.email,
      phone: shop!.phone,
      deviceType: model,
      service: "Wholesale Board Repair",
      description:
        "[Wholesale] " + shop!.shop + " / " + reference + "\n" + symptoms,
      preferredContact: "Email",
      sms_consent: false,
    });
    if (!ok) return false;
    const { error } = await jobs()
      .update({ synced: true })
      .eq("id", id)
      .eq("owner_id", owner);
    return !error;
  }
}
