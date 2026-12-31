import {createSupabaseAdminClient} from "@/lib/supabase/admin"
import {money} from "@/lib/commerce/catalog"
import { hasTcgAccess } from "@/lib/commerce/store";
import { hasMediaAccess } from "@/lib/media/auth";
import { hasPrintAccess } from "@/lib/print-lab/auth";
import { DisplayNameForm } from "@/components/auth/DisplayNameForm";
import { SignOutButton } from "@/components/auth/SignOutButton";
import {
  isCommunityParticipationAllowed,
  requireUserForPage,
} from "@/lib/communities/auth";
import { DEFAULT_DISPLAY_NAME } from "@/lib/communities/constants";
import { needsDisplayNameSetup } from "@/lib/communities/profile";
import { createPageMetadata } from "@/lib/seo/metadata";
import { redirect } from "next/navigation";
import Link from "next/link";
import { hasBlogAdminAccess } from "@/lib/blog/auth";
import { hasAcademyAdminAccess } from "@/lib/academy/auth";

export const dynamic = "force-dynamic";

export const metadata = createPageMetadata({
  title: "Your Account | PixelNation",
  description: "Manage your PixelNation account and display name.",
  path: "/account",
  noIndex: true,
  titleAbsolute: true,
});

function accountStatusLabel(status: "active" | "suspended"): string {
  if (status === "active") return "Active";
  return "Unavailable for Community participation";
}

export default async function AccountPage() {
  const { user, profile } = await requireUserForPage("/account");

  if (needsDisplayNameSetup(profile, user)) {
    redirect("/account/setup");
  }

  const suspended = !isCommunityParticipationAllowed(profile);
  const email = user.email ?? "";
  const purchases=await (async()=>{try{
    const {data}=await createSupabaseAdminClient().from('tcg_orders').select('reference,state,total,created_at').eq('user_id',user.id).not('state','in','(creating,expired)').order('created_at',{ascending:false}).limit(10)
    return data??[]
  }catch{return []}})()
  const tcgAdmin = !suspended && await hasTcgAccess(user.id).catch(() => false);
  const mediaAdmin = !suspended && await hasMediaAccess(user.id);
  const blogAdmin = !suspended && await hasBlogAdminAccess(user.id);
  const printAdmin = !suspended && await hasPrintAccess(user);
  const academyAdmin = !suspended && await hasAcademyAdminAccess(user.id);
  return (
    <div className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(56,221,248,0.1),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(244,197,66,0.08),_transparent_50%)]"
        aria-hidden
      />
      <div className="relative mx-auto max-w-2xl px-4 py-12 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-secondary">
          PixelNation Account
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          PIXELNATION ACCOUNT
        </h1>
        <p className="mt-3 text-base text-muted">
          Your PixelNation profile.
        </p>

        {!suspended&&<Link className="mt-5 inline-block rounded-xl bg-accent px-5 py-3 font-bold text-background" href="/collector-hub">Open Collector Hub →</Link>}
        {suspended ? (
          <div
            className="mt-6 rounded-xl border border-accent/40 bg-accent-muted p-4"
            role="status"
          >
            <p className="text-sm text-foreground">
              This account is currently unavailable for Community participation.
              You can still view your profile details below. Contact PixelNation
              if you need help.
            </p>
          </div>
        ) : null}

        <dl className="mt-8 space-y-4 rounded-2xl border border-card-border bg-card p-6">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
              Display name
            </dt>
            <dd className="mt-1 text-lg font-medium text-foreground">
              {profile.displayName}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
              Email
            </dt>
            <dd className="mt-1 break-all text-base text-foreground">{email}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
              Account status
            </dt>
            <dd className="mt-1 text-base text-foreground">
              {accountStatusLabel(profile.accountStatus)}
            </dd>
          </div>
        </dl>

        {!suspended && <section className="mt-8 rounded-2xl border border-card-border bg-card p-6"><h2 className="text-xl font-bold">Repair Academy</h2><p className="mt-2 text-muted">Find your workshops, practice sheets and completion certificates.</p><Link href="/training/workshops/student" className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2 font-semibold text-background">My workshops →</Link></section>}
        {purchases.length>0&&<section className="my-6 rounded-xl bg-card p-5"><h2 className="text-xl font-bold">TCG pickup orders</h2>{purchases.map(o=><Link prefetch={false} key={o.reference} href={'/tcg/confirmation?ref='+o.reference} className="block py-3 text-accent">{o.created_at.slice(0,10)} · {o.state} · {money(o.total)} →</Link>)}</section>}
        {tcgAdmin && (
          <section className="mt-8 rounded-2xl border border-card-border bg-card p-6">
            <h2 className="text-xl font-bold">PixelNationTCG</h2>
            <p className="mt-2 text-sm text-muted">Edit listings, drafts and storefront promotions.</p>
            <Link href="/admin/tcg" className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background">Open TCG editor →</Link>
          </section>
        )}
        {mediaAdmin && <section className="mt-8 rounded-2xl border border-card-border bg-card p-6"><h2 className="text-xl font-bold">Media Command Center</h2><p className="mt-2 text-sm text-muted">Plan content, review rights, track publishing and media performance.</p><Link href="/admin/media" className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background hover:bg-accent-hover">Open Media Command Center →</Link></section>}
        {!suspended && <Link className="mt-5 block text-accent underline" href="/3d-printing/inventor-lab">My Inventor Lab inquiries →</Link>}
        {blogAdmin && <section className="mt-8 rounded-2xl border border-card-border bg-card p-6"><h2 className="text-xl font-bold">Blog Studio</h2><p className="mt-2 text-sm text-muted">Manage PixelNation articles, drafts and scheduled posts.</p><Link href="/admin/blog" className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background hover:bg-accent-hover">Open Blog Studio →</Link></section>}

        {printAdmin && <section className="mt-8 rounded-2xl border border-card-border bg-card p-6"><h2 className="text-xl font-bold">3D Print Lab</h2><p className="mt-2 text-sm text-muted">Review requests, assign printers and manage pickups.</p><Link href="/admin/print-lab" className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background">Open print queue →</Link></section>}
        {academyAdmin && <section className="mt-8 rounded-2xl border border-card-border bg-card p-6"><h2 className="text-xl font-bold">Repair Academy Management</h2><p className="mt-2 text-sm text-muted">Manage class enrollment, waitlists and tuition records.</p><Link href="/admin/academy" className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background hover:bg-accent-hover">Open Academy Dashboard →</Link></section>}
        <section className="mt-10" aria-labelledby="edit-name-heading">
          <h2
            id="edit-name-heading"
            className="mb-4 text-lg font-semibold text-foreground"
          >
            Edit display name
          </h2>
          <DisplayNameForm
            initialName={
              profile.displayName === DEFAULT_DISPLAY_NAME
                ? ""
                : profile.displayName
            }
            redirectTo="/account"
            submitLabel="Update display name"
          />
        </section>

        <div className="mt-8 flex flex-wrap gap-3">
          <SignOutButton />
        </div>
      </div>
    </div>
  );
}
