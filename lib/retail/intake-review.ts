import type { CollectionRow } from "./tcgplayer";

export type ReviewedRow = CollectionRow & {
  quantityNumber: number | null;
  unitPriceCents: number | null;
  blockingIssues: string[];
  warnings: string[];
};

export function reviewImportRows(rows: CollectionRow[]): ReviewedRow[] {
  if (rows.length > 5000) throw new Error("Split the file into batches of 5,000 rows or fewer.");
  return rows.map((row) => {
    const blockingIssues: string[] = [];
    const warnings: string[] = [];
    if (row.issue) blockingIssues.push(row.issue);
    if (!row.name.trim()) blockingIssues.push("Missing product name.");
    const quantity = /^\d+$/.test(row.quantity) ? Number(row.quantity) : NaN;
    const quantityNumber = Number.isSafeInteger(quantity) && quantity > 0 && quantity <= 100000 ? quantity : null;
    if (quantityNumber === null) blockingIssues.push("Quantity must be a positive whole number.");
    if (!row.productId && (!row.game || !row.set || !row.number)) {
      warnings.push("Confirm the exact catalog product manually.");
    }
    if (!row.condition) warnings.push("Confirm product condition.");
    if (!row.finish) warnings.push("Confirm printing or finish.");
    if (!row.language) warnings.push("Confirm language.");
    const priceMatch = /^(\d*)(?:\.(\d{1,2}))?$/.exec(row.price);
    const cents = priceMatch && row.price ? Number(priceMatch[1] || "0") * 100 + Number((priceMatch[2] || "").padEnd(2, "0")) : NaN;
    const unitPriceCents = Number.isSafeInteger(cents) && cents > 0 ? cents : null;
    if (unitPriceCents === null) warnings.push("No valid reference price; set a retail price before publishing.");
    return {...row, quantityNumber, unitPriceCents, blockingIssues, warnings};
  });
}
