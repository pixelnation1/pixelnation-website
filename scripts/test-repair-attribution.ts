// node --conditions=react-server --import tsx --test scripts/test-repair-attribution.ts
import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import test from "node:test";
import { POST } from "../app/api/repair-events/route";
import { attributionOf, campaignSlug, channel, entryPage, eventOf } from "../lib/repair-attribution";
import { recordRepairMeasurement } from "../lib/repairforge";
import { enableMeasurement, measure } from "../lib/repair-visit";

const tag = {
  visit: randomUUID(),
  source: "TikTok",
  entry: "Home",
  device: "Phone",
  campaign: "console_test",
};
const event = { ...tag, event: "start" as const };

test("link builder sources are specific and a referral alone does not claim Shorts or a listing", () => {
  for (const [raw, label] of [
    ["youtube_shorts", "YouTube Shorts"],
    ["facebook", "Facebook"],
    ["google_business_profile", "Google Business Profile"],
    ["tiktok", "TikTok"],
  ]) {
    assert.equal(channel(new URLSearchParams({ utm_source: raw }), "https://www.google.com"), label);
  }
  assert.equal(channel(new URLSearchParams(), "https://www.youtube.com/test"), "YouTube");
  assert.equal(channel(new URLSearchParams(), "https://www.google.com/maps/"), "Google");
  assert.equal(channel(new URLSearchParams(), "https://notfacebook.com/"), "Referral");
  assert.equal(channel(new URLSearchParams(), ""), "Direct / unknown");
  assert.equal(
    channel(new URLSearchParams("utm_source=google&utm_medium=local"), ""),
    "Google Business Profile",
  );
});

test("public page categories exclude private paths, URLs and personal fields", () => {
  const q = new URLSearchParams("model=PlayStation%205&issue=hdmi");
  assert.equal(entryPage("/start-repair", q), "PS5 HDMI");
  assert.equal(entryPage("/appliance-repair/washer", q), "Appliances");
  for (const p of [
    "/account",
    "/admin/print-lab",
    "/login",
    "/portal/private",
    "/3d-printing/track",
    "/auth/callback",
  ])
    assert.equal(entryPage(p, q), undefined);
  for (const bad of [
    "person@example.invalid",
    "pn-secret",
    "rf-12345",
    "example123456",
    "x".repeat(42),
    "a/b",
    "abc%20",
  ])
    assert.equal(campaignSlug(bad), "");
  assert.deepEqual(attributionOf({ ...tag, notes: "omit" }), tag);
  assert.deepEqual(eventOf(event), event);
  for (const extra of [
    { event: "confirmed" },
    { ticket: "123" },
    { price: 5 },
    { visit: "x" },
    { campaign: "/query" },
    { entry: "/raw" },
    { source: "arbitrary" },
  ])
    assert.equal(eventOf({ ...event, ...extra }), undefined);
});

test("the public endpoint refuses unknown fields, origins, success claims and privacy-disabled measurement", async (t) => {
  const previous = process.env.VERCEL_ENV;
  process.env.VERCEL_ENV = "production";
  const outgoing = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 204 }));
  const send = (data: unknown, h: Record<string, string> = {}) =>
    POST(
      new Request("https://www.pixelnation.co/api/repair-events", {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "content-type": "application/json", origin: "https://www.pixelnation.co", ...h },
      }),
    );
  try {
    assert.equal((await send({ ...event, event: "confirmed" })).status, 400);
    assert.equal((await send({ ...event, customer: "private" })).status, 400);
    assert.equal((await send({ ...event, campaign: "a".repeat(600) })).status, 400);
    assert.equal((await send(event, { origin: "https://example.invalid" })).status, 403);
    assert.equal((await send(event, { dnt: "1" })).status, 204);
    assert.equal((await send(event, { "sec-gpc": "1" })).status, 204);
    process.env.VERCEL_ENV = "preview";
    assert.equal((await send(event)).status, 204);
    assert.equal(outgoing.mock.callCount(), 0);
  } finally {
    if (previous === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = previous;
  }
});

test("only a confirmed request carries a signed reference, with no quote amount or customer data", async (t) => {
  const saved = { ...process.env };
  const key = "fixture".repeat(9);
  process.env.PN_RF_BRIDGE_SECRET = key;
  process.env.VERCEL_ENV = "production";
  const bodies: unknown[] = [];
  t.mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
    const headers = new Headers(init.headers),
      raw = String(init.body),
      at = headers.get("x-pn-time");
    assert.equal(
      headers.get("x-pn-signature"),
      createHmac("sha256", key)
        .update(at + "." + raw)
        .digest("hex"),
    );
    bodies.push(JSON.parse(raw));
    return Response.json({ ok: true });
  });
  const id = randomUUID(),
    done = { ...tag, event: "confirmed" as const };
  try {
    assert.equal(await recordRepairMeasurement(event, id), false);
    assert.equal(await recordRepairMeasurement(done), false);
    assert.equal(await recordRepairMeasurement(event), true);
    assert.equal(await recordRepairMeasurement(done, id), true);
    assert.deepEqual(bodies, [
      { op: "pn_measure", data: event },
      { op: "pn_measure", data: done, id },
    ]);
  } finally {
    for (const k of ["PN_RF_BRIDGE_SECRET", "VERCEL_ENV"]) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  }
});

test("first touch survives navigation, collapses repeats, and expires after 30 minutes idle", (t) => {
  const store = new Map<string, string>(),
    seen: unknown[] = [];
  const storage = {
    getItem: (k: string) => store.get(k) || null,
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  };
  const loc = {
    hostname: "www.pixelnation.co",
    pathname: "/",
    search: "?utm_source=tiktok&utm_campaign=console_test&private=ignored",
  };
  const props = {
    location: loc,
    document: { referrer: "" },
    localStorage: storage,
    sessionStorage: storage,
    navigator: { doNotTrack: "0" },
    innerWidth: 390,
  };
  for (const [k, value] of Object.entries(props)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, k);
    Object.defineProperty(globalThis, k, { configurable: true, value });
    t.after(() => {
      if (old) Object.defineProperty(globalThis, k, old);
      else Reflect.deleteProperty(globalThis, k);
    });
  }
  let now = Date.now();
  t.mock.method(Date, "now", () => now);
  t.mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
    seen.push(JSON.parse(String(init.body)));
    return new Response(null, { status: 204 });
  });
  enableMeasurement(true);
  t.after(() => enableMeasurement(false));
  const first = measure("visit");
  assert.equal(first?.source, "TikTok");
  loc.pathname = "/mail-in-repair";
  loc.search = "?utm_source=facebook";
  assert.deepEqual(measure("start"), first);
  measure("visit");
  measure("start");
  assert.equal(seen.length, 2);
  assert.ok(!JSON.stringify(seen).includes("ignored"));
  now += 1800001;
  const next = measure("visit");
  assert.notEqual(first?.visit, next?.visit);
  assert.equal(next?.source, "Facebook");
  storage.setItem("pn-measurement-off", "1");
  assert.equal(measure("start"), undefined);
  assert.equal(seen.length, 3);
});
