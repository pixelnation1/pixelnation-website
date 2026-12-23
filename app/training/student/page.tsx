import Link from "next/link";
import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAcademyAdmin } from "@/lib/academy/auth";
import { requireActiveUser, requireUserForPage } from "@/lib/communities/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { optionFor, currency, SAMPLE_ENROLLMENTS, STAGE_LABELS, type Stage } from "@/lib/academy/dashboard";
import { CLASS_HOURS, balanceDueDate, displayDate } from "@/lib/training-program";
import { SITE } from "@/lib/site";
import { Practice } from "./Practice";

const path = "/training/student";
export const dynamic = "force-dynamic";
export const metadata = {title:"Student portal | PixelNation", robots:{index:false,follow:false}};
const tasks = [
  ["dates","Check your dates, including both sessions for a bootcamp."],
  ["travel","Review directions and plan for the lunch break."],
  ["question","Bring one repair question without customer details."],
] as const;
type Booking = {id:string; option_id:string; paid_cents:number; stage:Stage; prepared:string[]};

async function savePrep(form: FormData) {
  "use server";
  if (process.env.VERCEL_ENV !== "production") return;
  const {user} = await requireActiveUser();
  const id = form.get("booking");
  if (typeof id !== "string") return;
  const prepared = tasks.filter(([key])=>form.has(key)).map(([key])=>key);
  const {error} = await createSupabaseAdminClient().from("academy_student_access")
    .update({prepared}).eq("student_id",user.id).eq("enrollment_id",id).select("enrollment_id").single();
  if (error) throw new Error("Preparation could not be saved.");
  revalidatePath(path);
}

async function bookings(preview:boolean):Promise<Booking[] | null> {
  if (preview) {
    await requireAcademyAdmin().catch(()=>notFound());
    return SAMPLE_ENROLLMENTS.slice(0,2).map(row=>({id:row.id,option_id:row.optionId,stage:row.stage,paid_cents:row.paidCents,prepared:["dates"]}));
  }
  const {user,profile} = await requireUserForPage(path);
  if (profile.accountStatus !== "active") notFound();
  const {data,error} = await createSupabaseAdminClient().from("academy_student_access")
    .select("prepared, academy_enrollments!inner(id,option_id,stage,paid_cents)")
    .eq("student_id",user.id).in("academy_enrollments.stage",["confirmed","completed"]);
  if (error || !data) return null;
  return data.flatMap(row=>[row.academy_enrollments].flat().map(enrollment=>({
    ...enrollment,prepared:row.prepared,
  })));
}

export default async function Portal() {
  const preview = process.env.VERCEL_ENV !== "production";
  const rows = await bookings(preview);
  return <article className="mx-auto max-w-6xl space-y-8 px-4 py-12">
    <header><p className="text-sm font-semibold uppercase tracking-wide text-accent-secondary">PixelNation Repair Academy</p>
      <h1 className="mt-3 text-4xl font-bold">My training</h1>
      {preview && <p className="mt-3">Staff preview · Sample bookings only. Checklist changes are temporary.</p>}
    </header>
    {!rows ? <p>We couldn’t load your classes. Please try again later.</p> : !rows.length ?
      <p>No classes linked yet. If your seat is confirmed, contact the Academy with your booking reference.</p> :
      <div className="grid items-start gap-7 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">{rows.map(row=>{
          const option = optionFor(row.option_id);
          if (!option) return <p key={row.id}>Contact the Academy to review this booking.</p>;
          const remainder = Math.max(0,option.price*100-row.paid_cents);
          return <section key={row.id} className="rounded-2xl border border-card-border bg-card p-6">
            <p className="font-semibold text-accent-secondary">{STAGE_LABELS[row.stage]}</p>
            <h2 className="mt-2 text-2xl font-bold">{option.name}</h2>
            <p className="my-3">{option.dates}<br/>{CLASS_HOURS}</p>
            <a className="underline" href={SITE.maps.directionsUrl}>{SITE.address.singleLine}</a>
            <dl className="my-5 flex flex-wrap gap-6 rounded-xl bg-background p-4">{[["Tuition",option.price*100],["Paid",row.paid_cents],["Balance",remainder]].map(([label,value])=>
              <div key={label}><dt className="text-sm text-muted">{label}</dt><dd className="font-bold">{currency(Number(value))}</dd></div>)}</dl>
            {remainder > 0 && <p>Balance due {displayDate(balanceDueDate(option.starts))}. Use your Square invoice.</p>}
            {row.stage === "confirmed" && <form action={savePrep} className="mt-5 space-y-3">
              <input type="hidden" name="booking" value={row.id}/>
              <h3 className="font-bold">Before class · {row.prepared.length} of {tasks.length} saved</h3>
              {tasks.map(([key,label])=><label key={key} className="flex items-start gap-3"><input className="mt-1 size-5 shrink-0" type="checkbox" name={key} defaultChecked={row.prepared.includes(key)}/>{label}</label>)}
              {!preview && <button className="rounded-xl bg-accent px-4 py-3 font-bold text-background">Save preparation</button>}
            </form>}
          </section>;
        })}</div>
        <Practice />
      </div>}
    <footer className="flex flex-wrap gap-6"><Link className="underline" href="/training/faq">Student FAQs</Link><a className="underline" href={SITE.emailHref}>Contact the Academy</a></footer>
  </article>;
}
