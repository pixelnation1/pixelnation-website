import {
  attributionOf,
  campaignSlug,
  channel,
  entryPage,
  type Attribution,
  type RepairAction,
} from "./repair-attribution";

const storageKey = "pn-repair-visit-v1";
export const optOutKey = "pn-measurement-off";
const idleLimit = 30 * 60_000;
type State = { tag: Attribution; last: number; sent: RepairAction[] };
let enabled = false;

export function signalOff() {
  return (
    navigator.doNotTrack === "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
  );
}
export function forgetVisit() {
  try {
    sessionStorage.removeItem(storageKey);
  } catch {
    /* Storage unavailable. */
  }
}
export function enableMeasurement(active: boolean) {
  enabled = active;
}

function save(state: State) {
  sessionStorage.setItem(storageKey, JSON.stringify(state));
}
function visit(): State | undefined {
  if (!enabled || !["www.pixelnation.co", "pixelnation.co"].includes(location.hostname)) return;
  if (signalOff() || localStorage.getItem(optOutKey) === "1") {
    forgetVisit();
    return;
  }
  const query = new URLSearchParams(location.search);
  const entry = entryPage(location.pathname, query);
  if (!entry) return;
  const last = Date.now();
  const existing = JSON.parse(sessionStorage.getItem(storageKey) || "null") as State | null;
  const previous = attributionOf(existing?.tag);
  if (
    existing &&
    previous &&
    last >= existing.last &&
    last - existing.last < idleLimit &&
    Array.isArray(existing.sent)
  )
    return { tag: previous, last, sent: existing.sent };
  const tag = {
    visit: crypto.randomUUID(),
    entry,
    source: channel(query, document.referrer),
    campaign: campaignSlug(query.get("utm_campaign") || ""),
    device: innerWidth < 768 ? "Phone" : innerWidth < 1024 ? "Tablet" : "Desktop",
  };
  return { tag, last, sent: [] };
}

// No measurement can hold up navigation or change a request's retry identity.
export function measure(event: RepairAction): Attribution | undefined {
  try {
    const state = visit();
    if (!state) return;
    const fresh = !state.sent.includes(event);
    if (fresh) state.sent.push(event);
    save(state);
    if (fresh) {
      void fetch("/api/repair-events", {
        method: "POST",
        mode: "same-origin",
        credentials: "omit",
        referrerPolicy: "origin",
        keepalive: true,
        cache: "no-store",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...state.tag, event }),
      }).catch(() => {});
    }
    return state.tag;
  } catch {
    return;
  }
}
