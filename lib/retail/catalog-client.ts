// Read-only client for the existing TCGKingdoms public catalog endpoint.
// This is product reference data, never PixelNation's actual stock or selling price.
export type CatalogProduct = {
  id: string;
  externalId: string | null;
  name: string;
  game: string;
  setName: string;
  cardNumber: string | null;
  variant: string | null;
  productType: "Single Card" | "Sealed Product" | "Graded Card";
};
export type CatalogResult =
  | { ok: true; products: CatalogProduct[]; totalCount: number; hasMore: boolean }
  | { ok: false; reason: "invalid_query" | "unavailable" | "invalid_response" };

const url = "https://www.tcgkingdoms.com/api/catalog/search";
const types = new Set(["Single Card","Sealed Product","Graded Card"]);
type JsonRecord = Record<string, unknown>;
const isRecord = (v: unknown): v is JsonRecord => typeof v === "object" && v !== null && !Array.isArray(v);
const optionalString = (v: unknown) => typeof v === "string" ? v : null;

function product(value: unknown): CatalogProduct | null {
  if (!isRecord(value) || typeof value.id !== "string" || !value.id || typeof value.name !== "string" ||
    typeof value.game !== "string" || typeof value.setName !== "string" || typeof value.productType !== "string" ||
    !types.has(value.productType)) return null;
  return {id: value.id, externalId: optionalString(value.externalId), name: value.name,
    game: value.game, setName: value.setName, cardNumber: optionalString(value.cardNumber),
    variant: optionalString(value.variant), productType: value.productType as CatalogProduct["productType"]};
}

export async function searchCatalog(query: string, request: typeof fetch = fetch): Promise<CatalogResult> {
  const q = query.trim();
  if (q.length < 2 || q.length > 120) return {ok:false, reason:"invalid_query"};
  const target = new URL(url);
  target.searchParams.set("q", q);
  target.searchParams.set("limit", "10");
  try {
    const response = await request(target, {cache:"no-store", redirect:"error", signal:AbortSignal.timeout(8000),
      headers:{Accept:"application/json"}});
    if (!response.ok) return {ok:false, reason:"unavailable"};
    let data: unknown;
    try { data = await response.json(); } catch { return {ok:false, reason:"invalid_response"}; }
    if (!isRecord(data) || !Array.isArray(data.results) || !Number.isSafeInteger(data.totalCount) ||
      (data.totalCount as number) < 0 || typeof data.hasMore !== "boolean" || data.results.length > 10) {
      return {ok:false, reason:"invalid_response"};
    }
    const products = data.results.map(product);
    if (products.some(p => p === null)) return {ok:false, reason:"invalid_response"};
    return {ok:true,products:products as CatalogProduct[],totalCount:data.totalCount as number,hasMore:data.hasMore};
  } catch {
    return {ok:false, reason:"unavailable"};
  }
}
