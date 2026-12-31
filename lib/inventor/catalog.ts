export const path = "/3d-printing/inventor-lab";
export const version = "IL-1E-intro-20261230";
export const services = [
  {
    name: "Print my file",
    price: 2499,
    detail: "One ready-to-print model. No design changes.",
  },
  {
    name: "Visualize an idea",
    price: 6999,
    detail: "One concept image to explore a shape. No model or print.",
  },
  {
    name: "Replace a part",
    price: 8999,
    detail: "A simple cover or trim piece and a small test print.",
  },
  {
    name: "Create a 3D model",
    price: 11999,
    detail: "A simple STL with one minor correction within 75 minutes.",
  },
  {
    name: "Test a prototype",
    price: 21999,
    detail:
      "One fit check and print. Up to 150 g, six print hours and 2½ staff hours.",
  },
  {
    name: "Make a small batch",
    price: 0,
    detail: "Identical pieces after sample approval. Priced by project.",
  },
];
export const purposes = [
  "Display or organizer",
  "Cosmetic cover or trim",
  "Unloaded fit model",
  "Other / unsure",
  "Safety-critical, medical, high heat or child use",
];
export const dollars = (n: number) =>
  (n / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
export function classify(i: number, p: number, qty: number, nda: boolean) {
  const path = nda
    ? "Private review requested"
    : p === 3
      ? "Use review"
      : qty > 1 || i === 5
        ? "Batch review"
        : i === 0
          ? "File check"
          : "Design review";
  return {
    path,
    floor_cents: p >= 3 || qty > 1 ? null : services[i].price || null,
  };
}
// A preference is not an appointment until staff confirms. Dates are local calendar dates.
export function windows(now = new Date()) {
  const [m, d, y] = now
    .toLocaleDateString("en-US", { timeZone: "America/Chicago" })
    .split("/")
    .map(Number);
  const result: string[] = [];
  for (let n = 1; n <= 14; n++) {
    const day = new Date(Date.UTC(y, m - 1, d + n)),
      key = day.toISOString().slice(0, 10);
    if (
      [0, 6].includes(day.getUTCDay()) ||
      ["01-01", "07-04", "12-25"].includes(key.slice(5))
    )
      continue;
    for (const time of ["11:00 AM", "1:30 PM"])
      result.push(key + " · " + time + " CT");
  }
  return result;
}
export const publicCols = "id,kind,stage,window_ct,created_at,nda,qty";
export type Summary = {
  id: string;
  kind: string;
  stage: string;
  window_ct: string | null;
  created_at: string;
  nda: boolean;
  qty: number;
};
export const ref = (id: string) => "IL-" + id.slice(0, 8).toUpperCase();
