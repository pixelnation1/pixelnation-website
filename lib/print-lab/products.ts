import { estimate, parseCosts, type CostInputs } from "./costs";
import { products } from "../print-store";
export const modes = ["Stocked", "Made to order", "Both"] as const;
export const rights = [
  "Needs review",
  "Original design",
  "Commercial license",
  "Public domain",
  "Personal use only",
] as const;
export const reasons = [
  "Opening count",
  "Printed",
  "Sale",
  "Damaged",
  "Correction +",
  "Correction −",
] as const;
export type Reason = (typeof reasons)[number];
export type Product = {
  listing?: string;
  squareId?: string;
  name: string;
  sku: string;
  category: string;
  description: string;
  colors: string;
  materials: string;
  mode: (typeof modes)[number];
  days: number;
  price: number | null;
  sale: number | null;
  low: number;
  featured: boolean;
  archived: boolean;
  rights: (typeof rights)[number];
  source: string;
  photos: string[];
  costs: CostInputs;
  purge: number;
  packaging: number;
  license: number;
  fee: number;
  flat: number;
};
export type Row = {
  restock?: boolean;
  squareUnits?: number | null;
  id: string;
  version: number;
  units: number;
  product: Product;
};
export type Move = {
  id: string;
  product_id: string;
  reason: Reason;
  delta: number;
  note: string;
  created_at: string;
  cost: number;
  price: number;
  fees: number;
  balance: number;
};
export type Data = { rows: Row[]; moves: Move[] };
export const isUUID = (s: unknown): s is string =>
  typeof s === "string" &&
  /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(s);
export function blank(): Product {
  return {
    name: "",
    sku: "PN-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
    category: "",
    description: "",
    colors: "",
    materials: "",
    mode: "Both",
    days: 0,
    price: null,
    sale: null,
    low: 1,
    featured: false,
    archived: false,
    rights: "Needs review",
    source: "",
    photos: [],
    costs: {
      grams: 0,
      kg: 0,
      hours: 0,
      machine: 0,
      minutes: 0,
      labor: 0,
      other: 0,
      margin: 50,
    },
    purge: 0,
    packaging: 0,
    license: 0,
    fee: 0,
    flat: 0,
  };
}
export function template(i: number) {
  const p = products[i];
  return {
    ...blank(),
    name: p.title,
    category: p.group,
    description: p.details,
    photos: [p.image, ...(p.alternate ? [p.alternate] : [])],
  };
}
export function economics(p: Product, price = p.sale ?? p.price) {
  const c = estimate({ ...p.costs, grams: p.costs.grams + p.purge });
  const cost = c.total + p.packaging + p.license;
  const fees = price === null ? 0 : Math.round((price * p.fee) / 100) + p.flat;
  const profit = price === null ? null : price - cost - fees;
  const target = 100 - p.costs.margin - p.fee;
  return {
    ...c,
    cost,
    price,
    fees,
    profit,
    margin: price && profit !== null ? (100 * profit) / price : null,
    suggested: target > 0 ? Math.ceil(((cost + p.flat) * 100) / target) : null,
  };
}
export function permitted(p: Product) {
  return (
    p.rights === "Original design" ||
    ((p.rights === "Commercial license" || p.rights === "Public domain") &&
      !!p.source.trim())
  );
}
export function whole(n: unknown, max = 1000000): n is number {
  return typeof n === "number" && Number.isSafeInteger(n) && n >= 0 && n <= max;
}
export function clean(v: unknown): Product {
  if (!v || typeof v !== "object") throw Error("Enter product details.");
  const p = v as Product;
  function str(s: string, max = 120) {
    if (typeof s !== "string" || s.trim().length > max)
      throw Error("Check the length of your product details.");
    return s.trim();
  }
  const name = str(p.name),
    sku = str(p.sku, 40).toUpperCase(),
    category = str(p.category, 60),
    costs = parseCosts(p.costs);
  if (!name || !category || !costs || !/^[A-Z0-9][A-Z0-9_-]{0,39}$/.test(sku))
    throw Error(
      "Enter a name, category and SKU using letters, numbers, hyphens or underscores.",
    );
  if (
    !modes.includes(p.mode) ||
    !rights.includes(p.rights) ||
    typeof p.archived !== "boolean" ||
    typeof p.featured !== "boolean" ||
    !whole(p.days, 365) ||
    !whole(p.low) ||
    !whole(p.purge) ||
    !whole(p.packaging, 10000000) ||
    !whole(p.license, 10000000) ||
    !whole(p.flat, 10000000) ||
    !Number.isFinite(p.fee) ||
    p.fee < 0 ||
    p.fee > 100
  )
    throw Error("Check stock, cost and lead time.");
  if (
    (p.price !== null && (!whole(p.price, 100000000) || !p.price)) ||
    (p.sale !== null &&
      (!whole(p.sale, 100000000) || !p.sale || !p.price || p.sale >= p.price))
  )
    throw Error("Enter positive prices with sale below retail.");
  if (
    !Array.isArray(p.photos) ||
    p.photos.length > 6 ||
    new Set(p.photos).size !== p.photos.length ||
    !p.photos.every(
      (x) =>
        isUUID(x) ||
        products.some(
          (q) => q.image === x || (q.alternate === x && typeof x === "string"),
        ),
    )
  )
    throw Error("Check the photos.");
  const listing = p.archived ? "" : (p.listing ?? "");
  if (
    typeof listing !== "string" ||
    (listing && !products.some((item) => item.slug === listing))
  )
    throw Error("Choose a valid storefront design.");
  const squareId = p.archived ? "" : (p.squareId ?? "");
  if (
    typeof squareId !== "string" ||
    (squareId &&
      (!/^[A-Za-z0-9_-]{1,128}$/.test(squareId) ||
        !listing ||
        p.mode === "Made to order"))
  )
    throw Error("Square requires a linked stocked design.");
  const result = {
    squareId,
    listing,
    name,
    sku,
    category,
    costs,
    mode: p.mode,
    rights: p.rights,
    source: str(p.source, 500),
    description: str(p.description, 1500),
    materials: str(p.materials, 240),
    colors: str(p.colors, 240),
    days: p.days,
    low: p.low,
    price: p.price,
    sale: p.sale,
    featured: p.featured,
    archived: p.archived,
    purge: p.purge,
    license: p.license,
    packaging: p.packaging,
    fee: p.fee,
    flat: p.flat,
    photos: p.photos,
  };
  if (listing && (!permitted(result) || !result.price))
    throw Error(
      "Confirm commercial rights and retail price before sharing a listing.",
    );
  if (result.featured && !permitted(result))
    throw Error("Confirm commercial rights before marking a product featured.");
  return result;
}
export function movement(
  row: Row,
  reason: Reason,
  count: number,
  note: string,
  amount: number | null,
) {
  if (
    !reasons.includes(reason) ||
    !whole(count, 9999) ||
    !count ||
    row.product.archived
  )
    throw Error("Check the product and quantity.");
  if (
    typeof note !== "string" ||
    note.trim().length > 200 ||
    (!note.trim() && reason.startsWith("Correction"))
  )
    throw Error("Include a reason for corrections.");
  const delta = ["Sale", "Damaged", "Correction −"].includes(reason)
    ? -count
    : count;
  const balance = row.units + delta;
  if (!whole(balance)) throw Error("That change exceeds available inventory.");
  const sale = reason === "Sale";
  if (sale && (!permitted(row.product) || !whole(amount, 100000000) || !amount))
    throw Error(
      "Confirm commercial rights and the actual unit price before recording a sale.",
    );
  const { cost, fees } = economics(row.product, sale ? amount : null);
  if (sale && !cost)
    throw Error("Set unit costs in Edit product before recording a sale.");
  return {
    reason,
    delta,
    balance,
    note: note.trim(),
    cost,
    fees,
    price: sale ? amount! : 0,
    product_id: row.id,
  };
}
export function totals(moves: Move[]) {
  return moves.reduce(
    (t, m) => {
      if (m.reason === "Sale") {
        t.sold -= m.delta;
        t.revenue -= m.delta * m.price;
        t.profit -= m.delta * (m.price - m.cost - m.fees);
      }
      if (m.reason === "Damaged") t.loss -= m.delta * m.cost;
      return t;
    },
    { sold: 0, revenue: 0, profit: 0, loss: 0 },
  );
}
