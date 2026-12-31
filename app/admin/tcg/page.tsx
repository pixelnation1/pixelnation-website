import SquarePanel from "./SquarePanel";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { AuthError } from "@/lib/communities/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { catalog, editor } from "@/lib/commerce/store";
import { games, types, type Item } from "@/lib/commerce/catalog";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "TCG management",
  robots: { index: false, follow: false },
};
async function save(f: FormData) {
  "use server";
  await editor();
  const get = (k: string) => String(f.get(k) ?? "").trim();
  const slug = get("slug"),
    version = Number(get("version")),
    game = get("game"),
    kind = get("kind"),
    title = get("title"),
    description = get("description"),
    price = get("price");
  if (
    !/^[a-z0-9-]{1,90}$/.test(slug) ||
    !Object.hasOwn(games, game) ||
    !Object.hasOwn({ ...types, banner: true }, kind) ||
    title.length < 2 ||
    title.length > 100 ||
    description.length < 5 ||
    description.length > 500 ||
    (price && (!/^\d{1,6}(\.\d{1,2})?$/.test(price) || Number(price) <= 0))
  )
    redirect("/admin/tcg?result=invalid");
  const row = {
    slug,
    title,
    description,
    game,
    kind,
    cents: price && kind !== "banner" ? Math.round(Number(price) * 100) : null,
    featured: f.has("featured"),
    published: f.has("published"),
    version: version + 1,
    updated_at: new Date().toISOString(),
  };
  const db = createSupabaseAdminClient().from("tcg_store");
  const { error } = await (
    version
      ? db.update(row).eq("slug", slug).eq("version", version)
      : db.insert(row)
  )
    .select("slug")
    .single();
  if (error) redirect("/admin/tcg?result=conflict");
  revalidatePath("/tcg", "layout");
  redirect("/admin/tcg?result=saved");
}
function Form({ x }: { x?: Item }) {
  const field =
    "block rounded-lg border border-slate-500 bg-slate-900 text-white p-3 w-full";
  return (
    <details className="my-3 rounded-lg bg-card p-4">
      <summary className="cursor-pointer">
        {x
          ? (x.published ? "Live" : "Draft") +
            " · " +
            (types[x.kind] || "Banner") +
            " · " +
            x.title
          : "+ Add listing or promotion"}
      </summary>
      <form action={save} className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2">
        <input type="hidden" name="version" value={x?.version || 0} />
        <label>
          URL slug
          <input
            className={field}
            name="slug"
            defaultValue={x?.slug}
            required
            readOnly={!!x}
            pattern="[a-z0-9\-]+"
            maxLength={90}
          />
        </label>
        <label>
          Title
          <input
            className={field}
            name="title"
            defaultValue={x?.title}
            required
            minLength={2}
            maxLength={100}
          />
        </label>
        <label>
          Game / banner destination
          <select className={field} name="game" defaultValue={x?.game}>
            {Object.entries(games).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          Type
          <select className={field} name="kind" defaultValue={x?.kind}>
            {Object.entries({ ...types, banner: "Banner" }).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="sm:col-span-2">
          Description
          <textarea
            className={field}
            name="description"
            required
            defaultValue={x?.description}
            minLength={5}
            maxLength={500}
          />
        </label>
        <label>
          USD · blank for quote
          <input
            className={field}
            type="number"
            min=".01"
            step=".01"
            max="999999.99"
            name="price"
            defaultValue={x?.cents ? x.cents / 100 : ""}
          />
        </label>
        <label>
          <input name="featured" type="checkbox" defaultChecked={x?.featured} />{" "}
          Feature first
        </label>
        <label>
          <input
            name="published"
            type="checkbox"
            defaultChecked={x?.published}
          />{" "}
          Publish publicly
        </label>
        <button className="rounded-lg bg-accent p-3 font-bold text-background">
          Save changes
        </button>
      </form>
    </details>
  );
}
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ result?: string }>;
}) {
  let items: Item[];
  try {
    items = await catalog(true);
  } catch (e) {
    if (e instanceof AuthError && e.reason === "unauthenticated")
      redirect("/login?next=%2Fadmin%2Ftcg");
    return (
      <h1 className="p-10">
        TCG editor unavailable. Store editor access required.
      </h1>
    );
  }
  const { result } = await searchParams;
  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <h1 className="text-3xl font-bold">PixelNationTCG editor</h1>
      <p>
        Use lowercase letters, numbers and hyphens for unique slugs. Uncheck
        Publish to hide. Manual prices are estimates. Square controls linked
        products.
      </p>
      {result && (
        <p role="status" className="text-accent">
          {result === "saved"
            ? "Saved."
            : result === "invalid"
              ? "Check fields and price."
              : "Save failed. Check for duplicate slugs or reload before editing."}
        </p>
      )}
      <SquarePanel items={items} />
      <Form />
      {items.map((x) => (
        <Form key={x.slug + x.version} x={x} />
      ))}
    </div>
  );
}
