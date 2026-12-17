// Reused from TCGKingdoms lib/imports/tcgplayer.ts; keep parsing behavior aligned.
export const MAX_CSV_BYTES = 2 * 1024 * 1024;

export function readCsv(input: string) {
  // Excel can include a separator directive before the header.
  const source = input.replace(/^\uFEFF/, "");
  const directive = /^sep=([,;\t])\r?\n/i.exec(source);
  const data = directive ? source.slice(directive[0].length) : source;
  const header = data.split(/[\r\n]/, 1)[0].replace(/"(?:[^"]|"")*"/g, "");
  const separators = [",", ";", "\t"];
  const separator = directive?.[1] ?? separators.sort((a, b) =>
    header.split(b).length - header.split(a).length)[0];
  const [headers, ...rows] = records(data, separator);
  if (!headers?.some(Boolean) || !rows.length) throw new Error("Include a header row and at least one card.");
  return { headers, rows };
}

function records(input: string, separator: string) {
  const rows: string[][] = [];
  let row: string[] = [], field = "", quoted = false, closed = false;
  const source = input.replace(/^\uFEFF/, "");
  function finishField() {
    row.push(field.trim());
    field = "";
    closed = false;
  }
  function finishRow() {
    finishField();
    if (row.some(Boolean)) rows.push(row);
    row = [];
  }
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (quoted) {
      if (ch !== '"') field += ch;
      else if (source[i + 1] === '"') { field += '"'; i++; }
      else { quoted = false; closed = true; }
    } else if (ch === separator) finishField();
    else if (ch === "\n" || ch === "\r") {
      finishRow();
      if (ch === "\r" && source[i + 1] === "\n") i++;
    } else if (ch === '"' && !field && !closed) quoted = true;
    else if (closed && ch === " ") continue;
    else if (closed || ch === '"') throw new Error("Invalid quoting in the CSV.");
    else field += ch;
  }
  if (quoted) throw new Error("The CSV ends inside a quoted field.");
  finishRow();
  return rows;
}

const conditions: Record<string, string> = {
  NM: "Near Mint", LP: "Lightly Played", MP: "Moderately Played",
  HP: "Heavily Played", DMG: "Damaged",
};

export function validUnitPrice(value: string) {
  return /^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(value) && Number.isFinite(Number(value)) && Number(value) > 0;
}

function scannerPrice(raw: string) {
  const value = raw.replace(/^\$/, "").replace(/,/g, "");
  if (validUnitPrice(value)) return value;
  if (!/^\d*\.\d{3,}$/.test(value)) return "";
  const [whole, fraction] = value.split(".");
  const cents = Number(whole || "0") * 100 + Number(fraction.slice(0, 2)) + Number(fraction[2] >= "5");
  if (!Number.isSafeInteger(cents) || cents <= 0) return "";
  return (cents / 100).toFixed(2);
}

export function parseCollection(text: string) {
  const { headers: header, rows } = readCsv(text);
  const keys = header?.map(h => h.toLowerCase().replace(/[^a-z0-9]/g, "")) ?? [];
  if (!keys.some(k => ["productname","name","cardname","simplename"].includes(k)) ||
      !keys.some(k => ["quantity","totalquantity","addtoquantity"].includes(k))) {
    throw new Error("Choose a TCGplayer collection CSV with card names and quantities.");
  }
  if (!rows.length) throw new Error("The CSV contains no cards.");
  return rows.map((row, index) => {
    const get = (...names: string[]) => names.map(k => row[keys.indexOf(k)]).find(Boolean) ?? "";
    const id = get("productid", "tcgplayerproductid");
    const productId = /^[1-9]\d*$/.test(id) ? id : "";
    const quantity = get("quantity") || (Number(get("addtoquantity")) > 0 ? get("addtoquantity") : get("totalquantity","addtoquantity"));
    const rawPrice = [get("tcgmarketplaceprice"), get("tcgmarketprice","marketprice","price")].map(scannerPrice).find(Boolean);
    const condition = get("condition");
    const image = get("photourl","imageurl");
    return {
      row: index + 2, issue: row.length !== keys.length ? "Column count differs from the header." : "",
      name: get("productname","name","cardname","simplename"), game: get("productline","game","category"),
      set: get("setname","set","setcode"), number: get("cardnumber","number","collectornumber"),
      rarity: get("rarity"), finish: get("printing","finish"), language: get("language"),
      condition: conditions[condition.toUpperCase()] ?? condition, productId, quantity,
      price: rawPrice ?? "", image: /^https:\/\//i.test(image) ? image : productId ? `https://tcgplayer-cdn.tcgplayer.com/product/${productId}_in_1000x1000.jpg` : "",
    };
  });
}

export type CollectionRow = ReturnType<typeof parseCollection>[number];
