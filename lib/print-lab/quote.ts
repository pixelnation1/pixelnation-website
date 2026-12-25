import { estimate, type CostInputs } from "./costs";
const profiles = new Map([
  ["PLA", [1.24, 20, 14]],
  ["PLA+", [1.24, 24, 13]],
  ["PETG", [1.27, 26, 11]],
]);
export const minimumMargin = 40;
export const depositFor = (total: number) => Math.ceil(total / 2);
export function floorPrice(c: CostInputs) {
  return Math.max(
    1200,
    estimate({ ...c, margin: Math.max(c.margin, minimumMargin) }).suggested,
  );
}
export function priceMesh(
  cm3: number,
  dimensions: number[],
  material: string,
  qty: number,
  colors: number,
) {
  const profile = profiles.get(material);
  if (
    !profile ||
    !Number.isFinite(cm3) ||
    cm3 <= 0 ||
    dimensions.length !== 3 ||
    dimensions.some((d) => !Number.isFinite(d) || d <= 0 || d > 250) ||
    cm3 > (dimensions.reduce((a, v) => a * v, 1) / 1000) * 1.001 ||
    !Number.isInteger(qty) ||
    qty < 1 ||
    qty > 50 ||
    !Number.isInteger(colors) ||
    colors < 0 ||
    colors > 4
  )
    return null;
  const [density, kg, speed] = profile;
  const extra = Math.max(0, colors - 1);
  const grams = Math.ceil(qty * (cm3 * density * 0.35 + 2 + extra * 8));
  const minutes = Math.ceil((grams * 60) / speed + qty * 6);
  if (minutes > 60000) return null;
  const costs = {
    grams,
    kg,
    hours: Math.ceil((minutes / 60) * 100) / 100,
    machine: 2,
    minutes: 10 + qty * 2 + extra * 5,
    labor: 20,
    other: 1 + qty * 0.25,
    margin: minimumMargin,
  };
  const total = floorPrice(costs);
  return { grams, minutes, total, deposit: depositFor(total), costs };
}
export const demoKey = "pn-print-demo-v1";
