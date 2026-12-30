import type { Booking, Session } from "./catalog";
const hour = 3600000;
export const sources = [
  "facebook",
  "instagram",
  "tiktok",
  "youtube",
  "google",
  "workshop_email",
  "email",
  "qr",
  "pixel",
  "website",
  "referral",
  "direct",
] as const;
export function channel(v: unknown) {
  const s = String(v || "")
    .trim()
    .toLowerCase();
  return sources.find((x) => x === s) ?? "direct";
}
export function capture() {
  try {
    const p = new URLSearchParams(location.search);
    const label = channel(
      p.get("utm_source") ||
        p.get("via") ||
        (p.has("fbclid") ? "facebook" : ""),
    );
    const host = document.referrer ? new URL(document.referrer).hostname : "";
    const via =
      host && host !== location.hostname
        ? (["facebook", "instagram", "youtube", "tiktok", "google"].find(
            (s) => host === s + ".com" || host.endsWith("." + s + ".com"),
          ) ?? "referral")
        : "";
    const result =
      label !== "direct"
        ? label
        : via ||
          sessionStorage.getItem("pn-workshop-origin") ||
          (host ? "website" : "direct");
    sessionStorage.setItem("pn-workshop-origin", channel(result));
    return channel(result);
  } catch {
    return "direct";
  }
}
export function due(b: Booking, s: Session, now = Date.now()) {
  const delta = (Date.parse(s.start) - now) / hour;
  const ready = (k: string) => !b.notices[k] || b.notices[k] === "due";
  if (b.state === "wait")
    return delta > 0 && ready("waitlisted") ? "waitlisted" : null;
  if (b.state === "hold")
    return delta > 0 && Date.parse(b.expires) > now && b.notices.offer === "due"
      ? "offer"
      : null;
  if (b.state !== "paid") return null;
  if (delta > 0) {
    if (ready("confirmed")) return "confirmed";
    if (b.notices.confirmed !== "accepted" || (b.request && !b.resolution))
      return null;
    for (const [key, at, window] of [
      ["soon", 2, 1],
      ["reminder", 48, 6],
      ["week", 168, 12],
    ] as const) {
      if (
        delta <= at &&
        delta > at - window &&
        ready(key) &&
        Date.parse(b.created_at) <= Date.parse(s.start) - (at + 1) * hour
      )
        return key;
    }
    return null;
  }
  const elapsed = -delta - s.hours;
  if (
    !b.followups ||
    !b.stop_key ||
    b.attendance !== "present" ||
    (b.request && !b.resolution) ||
    elapsed < 2 ||
    elapsed > 144
  )
    return null;
  if (elapsed < 48 && ready("review")) return "review";
  if (elapsed >= 72 && ready("next")) return "next";
  return null;
}
export const track: Record<string, string[]> = {
  "0114": ["0121", "0429", "0325"],
  "0121": ["0325", "0429"],
  "0211": ["0225", "0527"],
  "0225": ["0527"],
  "0304": ["0325", "0415", "0617"],
  "0325": ["0415", "0429"],
  "0415": ["0429", "0617"],
  "0429": ["0513", "0617"],
  "0513": ["0527"],
  "0527": ["0617"],
};
export type Stock = { id: string; left: number; paused: boolean };
export function recommend(
  b: Booking,
  list: Booking[],
  stock: Stock[],
  catalog: Session[],
  now = Date.now(),
) {
  return (track[b.workshop.slice(0, 4)] || [])
    .flatMap((id) => catalog.filter((s) => s.id.slice(0, 4) === id))
    .find(
      (s) =>
        s &&
        Date.parse(s.start) > now + 24 * hour &&
        stock.some((x) => x.id === s.id && !x.paused && x.left > 0) &&
        !list.some(
          (x) =>
            x.workshop === s.id &&
            x.email.toLowerCase() === b.email.toLowerCase() &&
            !["closed", "refunded"].includes(x.state),
        ),
    );
}
export function low(
  s: Session,
  list: Booking[],
  stock: Stock,
  now = Date.now(),
) {
  const left =
    s.capacity -
    list.filter((b) => b.workshop === s.id && b.state === "paid").length;
  return Date.parse(s.start) > now &&
    !stock.paused &&
    left > 0 &&
    left <= 2 &&
    left === stock.left
    ? left
    : 0;
}
