"use client";
import { SquareRestock } from "./SquareRestock";
import { SquareCompare } from "./SquareCompare";
import Link from "next/link";
import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";
import { products } from "@/lib/print-store";
import { money } from "@/lib/print-lab/jobs";
import { costFields, type Spool } from "@/lib/print-lab/costs";
import {
  blank,
  clean,
  economics,
  permitted,
  template,
  movement,
  totals,
  reasons,
  rights,
  modes,
  type Data,
  type Row,
  type Product,
  type Reason,
} from "@/lib/print-lab/products";

const api = "/api/admin/print-lab/products";
const field =
  "mt-1 block min-h-11 w-full min-w-0 rounded-xl border border-white/20 bg-background px-3 py-2 text-base text-white";
const btn =
  "min-h-11 cursor-pointer rounded-xl border border-white/20 px-4 py-2 text-sm font-semibold hover:border-accent-secondary disabled:opacity-50";
const main = btn + " bg-accent text-background";
const panel = "rounded-2xl border border-white/15 bg-card p-4 sm:p-6";
const grid = "grid grid-cols-1 gap-4 sm:grid-cols-2";
const pct = (x: number | null) => (x === null ? "—" : x.toFixed(1) + "%");
const onHand = (r: Row) =>
  r.product.squareId ? (r.squareUnits ?? null) : r.units;
const low = (r: Row) =>
  !r.product.archived &&
  r.product.mode !== "Made to order" &&
  (onHand(r) ?? Infinity) <= r.product.low;
const photo = (s: string, images: Record<string, string>) =>
  s.startsWith("/") ? s : images[s] || api + "?photo=" + s;
const date = (iso: string) =>
  new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
function Stats({ values }: { values: [string, string | number][] }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {values.map(([key, v]) => (
        <div
          key={key}
          className="rounded-2xl border border-white/10 bg-card px-4 py-4"
        >
          <p className="text-xs font-semibold text-muted">{key}</p>
          <p className="mt-2 text-xl font-bold tabular-nums [overflow-wrap:anywhere] sm:text-2xl">
            {v}
          </p>
        </div>
      ))}
    </div>
  );
}
function Amount({
  label,
  value,
  onChange,
  step = "0.01",
  max,
  required = true,
}: {
  label: string;
  value: number | null;
  onChange: (v: number | null) => void;
  step?: string;
  max?: number;
  required?: boolean;
}) {
  return (
    <label className="min-w-0 text-sm text-muted">
      {label}
      <input
        type="number"
        step={step}
        min="0"
        max={max}
        required={required}
        className={field}
        value={value ?? ""}
        onChange={(e) =>
          onChange(e.target.value === "" ? null : Number(e.target.value))
        }
      />
    </label>
  );
}
async function resize(file: File) {
  if (
    file.size > 18000000 ||
    !["image/png", "image/webp", "image/jpeg"].includes(file.type)
  )
    throw Error("Choose a JPEG, PNG or WebP up to 18 MB.");
  const img = await createImageBitmap(file);
  const canvas = document.createElement("canvas"),
    scale = Math.min(1, 1100 / Math.max(img.width, img.height));
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Image tools unavailable.");
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  for (const q of [0.84, 0.65, 0.45]) {
    const s = canvas.toDataURL("image/webp", q);
    if (s.startsWith("data:image/webp") && s.length <= 620000) return s;
  }
  throw Error("Use a smaller photo or a browser with WebP support.");
}
type Images = Record<string, string>;
export function ProductDesk({
  initial,
  preview,
  spools,
}: {
  initial: Data;
  preview: boolean;
  spools: Spool[];
}) {
  const [data, setData] = useState(initial),
    [images, setImages] = useState<Images>({});
  const [filter, setFilter] = useState("Active"),
    [search, setSearch] = useState(""),
    [category, setCategory] = useState(""),
    [tab, setTab] = useState("Products"),
    [days, setDays] = useState(0);
  const [edit, setEdit] = useState<Row | null>(null),
    [stock, setStock] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const active = data.rows.filter((r) => !r.product.archived),
    alerts = active.filter(low);
  const categories = Array.from(
    new Set(data.rows.map((r) => r.product.category)),
  ).sort();
  const summary = active.reduce(
    (a, r) => ({
      units: a.units + (onHand(r) ?? 0),
      value: a.value + economics(r.product).cost * (onHand(r) ?? 0),
    }),
    { units: 0, value: 0 },
  );
  const listed = data.rows.filter((r) => {
    const p = r.product,
      m = economics(p);
    return (
      (!category || category === p.category) &&
      [p.name, p.sku, p.category, p.materials, p.colors]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase().trim()) &&
      (filter === "Archived"
        ? p.archived
        : !p.archived &&
          (filter === "Active" ||
            (filter === "Low stock" && low(r)) ||
            (filter === "Rights review" && !permitted(p)) ||
            (filter === "Featured" && p.featured) ||
            (filter === "Below target" &&
              (m.margin === null || m.margin < p.costs.margin))))
    );
  });
  const [asOf, setAsOf] = useState(() => Date.now());
  const history = data.moves.filter(
    (m) => !days || Date.parse(m.created_at) >= asOf - days * 86400000,
  );
  const sales = totals(history);
  function exportRows() {
    const catalog = tab === "Products";
    const names = new Map(data.rows.map((r) => [r.id, r.product]));
    const cells: (string | number)[][] = catalog
      ? [
          [
            "SKU",
            "Product",
            "Category",
            "On hand",
            "Low at",
            "Retail USD",
            "Sale USD",
            "Cost USD",
            "Profit USD",
            "Margin",
            "Commercial rights",
            "Archived",
          ],
          ...listed.map((r) => {
            const p = r.product,
              e = economics(p);
            return [
              p.sku,
              p.name,
              p.category,
              onHand(r) ?? "Unavailable",
              p.low,
              p.price === null ? "" : p.price / 100,
              p.sale === null ? "" : p.sale / 100,
              e.cost / 100,
              e.profit === null ? "" : e.profit / 100,
              pct(e.margin),
              p.rights,
              p.archived ? "Yes" : "No",
            ];
          }),
        ]
      : [
          [
            "Time UTC",
            "SKU",
            "Product",
            "Reason",
            "Change",
            "Balance",
            "Unit cost USD",
            "Unit sale USD",
            "Unit fees USD",
            "Sale profit USD",
            "Notes",
          ],
          ...history.map((m) => {
            const p = names.get(m.product_id);
            return [
              m.created_at,
              p?.sku ?? "",
              p?.name ?? "",
              m.reason,
              m.delta,
              m.balance,
              m.cost / 100,
              m.price / 100,
              m.fees / 100,
              m.reason === "Sale"
                ? (-m.delta * (m.price - m.cost - m.fees)) / 100
                : "",
              m.note,
            ];
          }),
        ];
    const csv = cells
      .map((row) =>
        row
          .map((v) =>
            typeof v === "number"
              ? v
              : '"' +
                (/^\s*[=+@-]/.test(v) ? "'" : "") +
                v.replaceAll('"', '""') +
                '"',
          )
          .join(","),
      )
      .join("\r\n");
    const a = document.createElement("a");
    a.download = catalog ? "print-products.csv" : "print-movements.csv";
    a.href = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function open(row?: Row, move = false) {
    setNotice("");
    setError("");
    setStock(move);
    setEdit(
      row ?? {
        id: crypto.randomUUID(),
        units: 0,
        version: 0,
        product: blank(),
      },
    );
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  }
  async function commit(
    payload: Record<string, unknown>,
    next: Data,
    message: string,
  ) {
    setBusy(true);
    setError("");
    try {
      if (preview) setData(next);
      else {
        const res = await fetch(api, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const result = await res.json();
        if (!res.ok)
          throw Error(result.error || "Check inventory before retrying.");
        setData(result);
      }
      setAsOf(Date.now());
      setNotice(message);
      dialog.current?.close();
      setEdit(null);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Check whether your changes saved before retrying.",
      );
    } finally {
      setBusy(false);
    }
  }
  function save(value: Product, uploads: Images) {
    if (!edit || busy) return;
    try {
      const product = clean(value);
      if (
        product.listing &&
        data.rows.some(
          (r) =>
            r.id !== edit.id &&
            !r.product.archived &&
            r.product.listing === product.listing,
        )
      )
        throw Error(
          "Unlink the other product from that storefront design first.",
        );
      if (
        data.rows.some((r) => r.id !== edit.id && r.product.sku === product.sku)
      )
        throw Error("That SKU is already in use.");
      if (product.archived && edit.units > 0)
        throw Error("Account for the remaining stock before archiving.");
      const row = { ...edit, product, version: edit.version + 1 };
      if (preview) setImages({ ...images, ...uploads });
      void commit(
        {
          kind: "save",
          id: edit.id,
          version: edit.version,
          product,
          images: uploads,
        },
        { ...data, rows: [row, ...data.rows.filter((r) => r.id !== row.id)] },
        product.name + " saved · " + product.sku,
      );
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function post(
    reason: Reason,
    count: number,
    note: string,
    amount: number | null,
  ) {
    if (!edit || busy) return;
    try {
      const m = {
        ...movement(edit, reason, count, note, amount),
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
      };
      void commit(
        {
          kind: "move",
          id: edit.id,
          version: edit.version,
          reason,
          count,
          note,
          amount,
          action: m.id,
        },
        {
          rows: data.rows.map((r) =>
            r.id === edit.id
              ? { ...r, units: m.balance, version: r.version + 1 }
              : r,
          ),
          moves: [m, ...data.moves],
        },
        edit.product.name + " · " + reason + " · " + m.balance + " on hand",
      );
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <Link
        href="/admin/print-lab"
        className="font-semibold text-accent-secondary"
      >
        ← Print queue & filament
      </Link>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-accent-secondary">
            Print Lab · Private
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Products & profit
          </h1>
        </div>
        <button className={main} onClick={() => open()}>
          + New product
        </button>
      </header>
      <p className="text-sm text-muted">
        {preview && (
          <strong className="text-accent">
            Preview · Sample inventory resets on reload.{" "}
          </strong>
        )}
        Only linked designs share prices and pickup status. Record completed
        sales here after collecting payment.
      </p>
      {active.some((r) => r.product.squareId) && (
        <p className="text-sm text-accent">
          Square counts refresh on page load. Unknown counts are excluded from
          totals. Square sales stay in Square reports.{" "}
          <button className="underline" onClick={() => location.reload()}>
            Refresh
          </button>
        </p>
      )}
      <Stats
        values={[
          ["Active products", active.length],
          ["Finished units", summary.units],
          ["Stock at current cost", money(summary.value)],
          ["Low stock", alerts.length],
        ]}
      />
      <div className="flex flex-wrap gap-2 border-b border-white/15 pb-4">
        {["Products", "Stock history", "Profitability"].map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            className={
              btn +
              " aria-pressed:bg-accent-secondary aria-pressed:text-background"
            }
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
        <button className={btn} onClick={exportRows}>
          {tab === "Products" ? "Export products" : "Export movements"}
        </button>
        {alerts.length > 0 && (
          <button
            className={btn + " text-accent sm:ml-auto"}
            onClick={() => {
              setTab("Products");
              setFilter("Low stock");
              setSearch("");
              setCategory("");
            }}
          >
            Review low stock ({alerts.length})
          </button>
        )}
      </div>
      <p role="status" className="text-accent-secondary">
        {notice}
      </p>
      {tab === "Products" ? (
        <>
          <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
            <input
              aria-label="Search products"
              placeholder="Search name, SKU, color or material"
              className={field}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className={field}
              aria-label="Product category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select
              className={field}
              aria-label="Product status"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {[
                "Active",
                "Low stock",
                "Below target",
                "Rights review",
                "Featured",
                "Archived",
              ].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          {!listed.length && (
            <div className={panel}>
              {data.rows.length
                ? "No products match those filters."
                : "Create your first product from a storefront design or start with a blank record."}
            </div>
          )}
          <div className="grid gap-4 lg:grid-cols-2">
            {listed.map((r) => {
              const p = r.product,
                e = economics(p);
              return (
                <article key={r.id} className={panel}>
                  <div className="flex items-start gap-4">
                    {p.photos[0] && (
                      <Image
                        unoptimized
                        width={84}
                        height={84}
                        alt=""
                        src={photo(p.photos[0], images)}
                        className="size-20 rounded-xl object-cover"
                      />
                    )}
                    <div className="min-w-0 break-words">
                      <p className="text-xs text-accent-secondary">
                        {p.sku} · {p.category}
                      </p>
                      <h2 className="my-1 text-xl font-bold">
                        {p.featured ? "★ " : ""}
                        {p.name}
                      </h2>
                      <p className="text-sm text-muted">
                        {p.mode}{" "}
                        {p.days > 0 && " · " + p.days + " day lead time"}
                      </p>
                    </div>
                  </div>
                  <div className="my-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      [
                        p.squareId ? "Square" : "On hand",
                        onHand(r) ?? "Unknown",
                      ],
                      [p.sale ? "Sale price" : "Retail", money(e.price)],
                      ["Unit profit", money(e.profit)],
                      ["Margin", pct(e.margin)],
                    ].map(([l, v]) => (
                      <div key={l}>
                        <p className="text-xs text-muted">{l}</p>
                        <b className="break-all">{v}</b>
                      </div>
                    ))}
                  </div>
                  <p className="mb-4 text-sm text-accent">
                    {low(r) && "Low stock · "}
                    {!permitted(p) && "Check rights · "}
                    {!e.cost && "Cost missing · "}
                    {e.margin !== null &&
                      e.margin < p.costs.margin &&
                      "Below target · "}
                    Cost {money(e.cost)}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button className={btn} onClick={() => open(r)}>
                      {p.archived ? "Edit / restore" : "Edit product"}
                    </button>
                    {!p.archived && !p.squareId && (
                      <button
                        className={btn + " text-accent"}
                        onClick={() => open(r, true)}
                      >
                        Update stock
                      </button>
                    )}
                  </div>
                  {r.restock && p.squareId && (
                    <SquareRestock id={r.id} version={r.version} />
                  )}
                </article>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">{tab}</h2>
            <select
              aria-label="Report period"
              className={btn + " bg-background"}
              value={days}
              onChange={(e) => {
                setDays(+e.target.value);
                setAsOf(Date.now());
              }}
            >
              <option value={0}>All time</option>
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
          </div>
          {tab === "Stock history" ? (
            <>
              {!history.length && <p>No inventory changes in this period.</p>}
              {history.map((m) => (
                <div className={panel} key={m.id}>
                  <p className="text-sm text-muted">
                    {date(m.created_at)} CT · {m.reason}
                  </p>
                  <b>
                    {data.rows.find((r) => r.id === m.product_id)?.product.name}{" "}
                    · {m.delta > 0 ? "+" : ""}
                    {m.delta} → {m.balance} on hand
                  </b>
                  <p className="break-words">{m.note}</p>
                  {m.price > 0 && (
                    <p>
                      Unit sale {money(m.price)} · Cost {money(m.cost)} · Fees{" "}
                      {money(m.fees)}
                    </p>
                  )}
                </div>
              ))}
            </>
          ) : (
            <>
              <Stats
                values={[
                  ["Units sold", sales.sold],
                  ["Recorded sales", money(sales.revenue)],
                  ["Estimated profit on sales", money(sales.profit)],
                  ["Damage at cost", money(sales.loss)],
                ]}
              />
              <p className="text-sm text-muted">
                Sales use the price, estimated production cost and fees recorded
                at sale time. Damage is separate. Excludes tax, refunds and
                unallocated overhead. Profit after damage{" "}
                {money(sales.profit - sales.loss)}.
              </p>
              {data.rows
                .map((r) => ({
                  r,
                  t: totals(history.filter((m) => m.product_id === r.id)),
                }))
                .sort((a, b) => b.t.profit - a.t.profit)
                .map(({ r, t }) => (
                  <div key={r.id} className={panel}>
                    <b>
                      {r.product.name} · {r.product.sku}
                    </b>
                    <p className="mt-2 text-muted">
                      {t.sold} sold · {money(t.revenue)} sales ·{" "}
                      {money(t.profit)} profit ·{" "}
                      {pct(t.revenue ? (100 * t.profit) / t.revenue : null)}{" "}
                      margin
                    </p>
                  </div>
                ))}
            </>
          )}
        </>
      )}
      <dialog
        aria-label="Manage product"
        ref={dialog}
        onCancel={(e) => {
          if (busy) e.preventDefault();
          else setEdit(null);
        }}
        className="m-auto max-h-[90dvh] w-[min(94vw,840px)] rounded-2xl border border-white/20 bg-background p-5 text-white backdrop:bg-black/75 sm:p-7"
      >
        {edit && (
          <fieldset disabled={busy} className="min-w-0">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-bold">
                {stock
                  ? "Update stock"
                  : edit.version
                    ? "Edit product"
                    : "New product"}
              </h2>
              <button
                className={btn}
                onClick={() => {
                  dialog.current?.close();
                  setEdit(null);
                }}
              >
                Cancel
              </button>
            </div>
            {stock ? (
              <Movement
                row={edit}
                first={!data.moves.some((m) => m.product_id === edit.id)}
                submit={post}
              />
            ) : (
              <Editor
                row={edit}
                images={images}
                categories={categories}
                spools={spools}
                save={save}
              />
            )}
            {busy && <p role="status">Saving…</p>}
            {error && (
              <p role="alert" className="mt-3 text-accent">
                {error}
              </p>
            )}
          </fieldset>
        )}
      </dialog>
    </div>
  );
}
function Movement({
  row,
  first,
  submit,
}: {
  row: Row;
  first: boolean;
  submit: (r: Reason, n: number, note: string, price: number | null) => void;
}) {
  const [reason, setReason] = useState<Reason>(
      first ? "Opening count" : "Printed",
    ),
    [qty, setQty] = useState<number | null>(1),
    [amount, setAmount] = useState(economics(row.product).price),
    [note, setNote] = useState("");
  const sale = reason === "Sale";
  const balance =
    row.units +
    (["Sale", "Damaged", "Correction −"].includes(reason) ? -1 : 1) *
      (qty ?? 0);
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        submit(reason, qty ?? 0, note, amount);
      }}
    >
      <h3 className="text-xl font-semibold">
        {row.product.name} · {row.units} on hand
      </h3>
      <label className="block">
        Action
        <select
          className={field}
          value={reason}
          onChange={(e) => setReason(e.target.value as Reason)}
        >
          {reasons
            .filter((r) => first || r !== "Opening count")
            .map((r) => (
              <option key={r}>{r}</option>
            ))}
        </select>
      </label>
      <Amount label="Units" value={qty} onChange={setQty} max={9999} step="1" />
      {sale && (
        <>
          <Amount
            label="Actual unit price before tax ($)"
            value={amount === null ? null : amount / 100}
            onChange={(v) => setAmount(v === null ? null : Math.round(v * 100))}
          />
          <p>Records a completed sale only. No payment is collected.</p>
          {!permitted(row.product) && (
            <p className="text-accent">
              Confirm commercial rights in Edit product first.
            </p>
          )}
        </>
      )}
      <label className="block">
        Note or receipt number
        <input
          className={field}
          value={note}
          maxLength={200}
          required={reason.startsWith("Correction")}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      <p className={balance < 0 ? "text-accent" : "text-muted"}>
        {balance < 0
          ? "Not enough stock."
          : "New balance · " + balance + " units"}
      </p>
      <button
        className={main}
        disabled={!qty || balance < 0 || (sale && !permitted(row.product))}
      >
        Record change
      </button>
    </form>
  );
}

function Editor({
  row,
  images,
  categories,
  spools,
  save,
}: {
  row: Row;
  images: Images;
  categories: string[];
  spools: Spool[];
  save: (p: Product, uploads: Images) => void;
}) {
  const [p, setP] = useState(row.product),
    [pending, setPending] = useState(false),
    [message, setMessage] = useState(""),
    [uploads, setUploads] = useState<Images>({});
  const e = economics(p);
  const patch = (fields: Partial<Product>) =>
    setP((old) => ({
      ...old,
      ...fields,
      ...(fields.sku !== undefined ||
      fields.listing === "" ||
      fields.mode === "Made to order"
        ? { squareId: "", ...(old.squareId ? { listing: "" } : {}) }
        : {}),
    }));
  function dollars(
    k: "price" | "sale" | "packaging" | "license" | "flat",
    label: string,
  ) {
    const optional = k === "price" || k === "sale";
    return (
      <Amount
        label={label}
        value={p[k] === null ? null : p[k] / 100}
        required={!optional}
        onChange={(n) =>
          patch({
            [k]: n === null && optional ? null : Math.round((n ?? 0) * 100),
          })
        }
      />
    );
  }
  function textField(
    k: "name" | "category" | "sku" | "materials" | "colors" | "source",
    label: string,
    max = 120,
  ) {
    return (
      <label className="min-w-0 text-sm text-muted">
        {label}
        <input
          className={field}
          maxLength={max}
          required={["name", "category", "sku"].includes(k)}
          list={k === "category" ? "categories" : undefined}
          value={p[k]}
          onChange={(ev) => patch({ [k]: ev.target.value })}
        />
      </label>
    );
  }
  async function add(files: File[]) {
    setMessage("");
    setPending(true);
    try {
      if (files.length + p.photos.length > 6)
        throw Error("Keep up to six photos.");
      const next: Images = {};
      for (const file of files) next[crypto.randomUUID()] = await resize(file);
      setUploads({ ...uploads, ...next });
      patch({ photos: [...p.photos, ...Object.keys(next)] });
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setPending(false);
    }
  }
  function submit(ev: FormEvent) {
    ev.preventDefault();
    save(
      p,
      Object.fromEntries(
        Object.entries(uploads).filter(([id]) => p.photos.includes(id)),
      ),
    );
  }
  return (
    <form className="space-y-5" onSubmit={submit}>
      {!row.version && (
        <label className="block">
          Start with a design
          <select
            className={field}
            defaultValue=""
            onChange={(ev) => {
              setP(
                ev.target.value === "" ? blank() : template(+ev.target.value),
              );
              setUploads({});
            }}
            disabled={pending}
          >
            <option value="">Blank product</option>
            {products.map((q, i) => (
              <option key={q.slug} value={i}>
                {q.title}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className={grid}>
        {textField("name", "Product name")}
        {textField("sku", "SKU", 40)}
        {textField("category", "Category · choose or type a new one", 60)}
        <datalist id="categories">
          {categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <label className="text-sm text-muted">
          Fulfillment
          <select
            className={field}
            value={p.mode}
            onChange={(ev) =>
              patch({ mode: ev.target.value as Product["mode"] })
            }
          >
            {modes.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        {textField("materials", "Materials", 240)}
        {textField("colors", "Colors", 240)}
        <Amount
          label="Lead time (days)"
          step="1"
          max={365}
          value={p.days}
          onChange={(n) => patch({ days: n ?? 0 })}
        />
        <Amount
          label="Low stock threshold"
          step="1"
          value={p.low}
          onChange={(n) => patch({ low: n ?? 0 })}
        />
      </div>
      <label className="block text-sm text-muted">
        Description
        <textarea
          className={field}
          maxLength={1500}
          rows={3}
          value={p.description}
          onChange={(ev) => patch({ description: ev.target.value })}
        />
      </label>
      <fieldset disabled={pending} className={panel + " min-w-0"}>
        <label className="block font-bold">
          Photos · first image is the cover
          <input
            className={field}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(ev) => {
              void add(Array.from(ev.target.files ?? []));
              ev.target.value = "";
            }}
          />
        </label>
        <p className="my-2 text-sm text-muted">
          Up to six JPEG, PNG or WebP images. Save to keep changes.
        </p>
        {pending && <p>Preparing images…</p>}
        {message && <p role="alert">{message}</p>}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {p.photos.map((id, i) => (
            <div key={id}>
              <Image
                unoptimized
                alt={"Product photo " + (i + 1)}
                src={photo(id, { ...images, ...uploads })}
                width={200}
                height={200}
                className="aspect-square w-full rounded-xl object-cover"
              />
              {i !== 0 && (
                <button
                  type="button"
                  className="mr-3 min-h-11 text-sm text-accent"
                  onClick={() =>
                    patch({ photos: [id, ...p.photos.filter((s) => s !== id)] })
                  }
                >
                  Set cover
                </button>
              )}
              <button
                type="button"
                className="min-h-11 text-sm underline"
                onClick={() =>
                  patch({ photos: p.photos.filter((s) => s !== id) })
                }
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </fieldset>
      <div className={grid}>
        <label className="text-sm text-muted">
          Commercial rights
          <select
            className={field}
            value={p.rights}
            onChange={(ev) =>
              patch({ rights: ev.target.value as Product["rights"] })
            }
          >
            {rights.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        {textField("source", "Creator, license or proof link", 500)}
      </div>
      <div className="flex flex-wrap gap-5">
        <label>
          <input
            type="checkbox"
            checked={p.featured}
            onChange={(ev) => patch({ featured: ev.target.checked })}
          />{" "}
          Featured selection
        </label>
        {row.version > 0 && (
          <label>
            <input
              type="checkbox"
              checked={p.archived}
              onChange={(ev) => patch({ archived: ev.target.checked })}
            />{" "}
            Archived
          </label>
        )}
      </div>
      {row.product.squareId && !p.squareId && (
        <p className="text-accent" role="alert">
          Saving will disconnect Square. Review the local count of {row.units}{" "}
          units before relisting.
        </p>
      )}
      {p.squareId && !p.listing && (
        <p role="alert" className="text-accent">
          Choose a storefront design below to finish linking Square.
        </p>
      )}
      <SquareCompare
        linked={p.squareId}
        link={(squareId) =>
          patch(squareId ? { squareId } : { squareId: "", listing: "" })
        }
        key={p.sku}
        sku={p.sku}
        units={row.units}
        price={p.price}
        apply={(price) => patch({ price })}
      />
      <h3 className="text-xl font-bold">Pricing & unit costs</h3>
      <div className={grid}>
        {dollars("price", "Retail price ($)")}
        {dollars("sale", "Sale price ($) · optional")}
      </div>
      {spools.length > 0 && (
        <label className="block text-sm text-muted">
          Copy filament rate from inventory
          <select
            className={field}
            value=""
            onChange={(ev) => {
              const spool = spools.find((s) => s.id === ev.target.value);
              if (spool)
                patch({ costs: { ...p.costs, kg: spool.kg_cents / 100 } });
            }}
          >
            <option value="">Choose a spool</option>
            {spools.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label} · {money(s.kg_cents)}/kg
              </option>
            ))}
          </select>
        </label>
      )}
      <div className={grid}>
        {costFields.map(([key, label, max]) => (
          <Amount
            key={key}
            label={key === "grams" ? "Part filament (g)" : label}
            max={max}
            value={p.costs[key]}
            onChange={(n) => patch({ costs: { ...p.costs, [key]: n ?? 0 } })}
          />
        ))}
        <Amount
          label="Purge and waste (g)"
          step="1"
          value={p.purge}
          onChange={(n) => patch({ purge: n ?? 0 })}
        />
        {dollars("packaging", "Packaging ($)")}
        {dollars("license", "Design royalty ($)")}
        <Amount
          label="Payment fee (%)"
          value={p.fee}
          max={100}
          onChange={(n) => patch({ fee: n ?? 0 })}
        />
        {dollars("flat", "Fixed fee allocated per unit ($)")}
      </div>
      <div aria-live="polite">
        <Stats
          values={[
            ["Unit cost", money(e.cost)],
            ["Profit after fees", money(e.profit)],
            ["Margin", pct(e.margin)],
            [
              "Target price",
              e.suggested === null ? "Unreachable" : money(e.suggested),
            ],
          ]}
        />
        <p className="my-3 text-sm text-muted">
          Material {money(e.material)} · Machine {money(e.machine)} · Labor{" "}
          {money(e.labor)} · Fees {money(e.fees)}. Based on{" "}
          {p.sale ? "sale" : "retail"} price before tax.
        </p>
        {(!e.cost || (e.margin !== null && e.margin < p.costs.margin)) && (
          <p className="mb-3 text-accent">
            {!e.cost
              ? "Enter unit costs for a meaningful profit estimate."
              : "Price is below the target margin."}
          </p>
        )}
      </div>
      <section className={panel}>
        <label className="font-bold">
          Storefront synchronization
          <select
            className={field}
            value={p.archived ? "" : (p.listing ?? "")}
            disabled={p.archived}
            onChange={(ev) => patch({ listing: ev.target.value })}
          >
            <option value="">Private only</option>
            {products.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <p className="mt-2 text-sm text-muted">
          On the live site, saving a link shares the current sale or retail
          price, featured selection and Lab pickup status for the selected
          design. Private photos, notes and costs stay private. Unlinking
          returns the design to quote only.
        </p>
        {p.listing && !p.archived && (
          <p className="mt-3 text-accent">
            Listing · {money(e.price)} ·{" "}
            {p.squareId
              ? "Square-managed stock"
              : row.units > 0 && p.mode !== "Made to order"
                ? "Ready for pickup"
                : p.mode === "Stocked"
                  ? "Check availability"
                  : "Made to order"}
          </p>
        )}
      </section>
      <button className={main + " w-full"} disabled={pending}>
        Save product
      </button>
    </form>
  );
}
