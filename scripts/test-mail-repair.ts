/** Run from the website root with npx --yes tsx --conditions=react-server --test scripts/test-mail-repair.ts */
import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import test from "node:test";
import { validMailEmail } from "../lib/nationwide-repair";
import { reportMailReceipt, syncMail } from "../lib/repairforge";

test("mail-in address validation accepts aliases and rejects malformed local and domain parts", () => {
  assert.ok(validMailEmail("customer+ps5@example.invalid"));
  for (const invalid of ["a@b", "a.b.@example.com", ".x@example.com", "x..y@example.com",
    "x y@example.com", "a@a..com", "a@-host.com", "a".repeat(65) + "@example.com"]) {
    assert.equal(validMailEmail(invalid), false);
  }
});

test("mail-in credentials cannot be replayed and receipt reports are signed without buyer details", async (t) => {
  const id = randomUUID(), receipt = randomUUID(), token = "a".repeat(48);
  const replies: unknown[] = [];
  const sent: unknown[] = [];
  const secret = randomUUID() + randomUUID();
  const previous = process.env;
  t.mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
    const headers = new Headers(init.headers);
    const body = String(init.body);
    const mac = createHmac("sha256", secret).update(headers.get("x-pn-time") + "." + body).digest("hex");
    assert.equal(headers.get("x-pn-signature"), mac);
    sent.push(JSON.parse(body));
    return Response.json(replies.shift() ?? {});
  });
  try {
    process.env = { ...previous, VERCEL_ENV: "production", PN_RF_BRIDGE_SECRET: secret };
    const intake = () => syncMail(id, {
      name: "Synthetic Check", email: "test@example.invalid", phone: "", service: "Console Repair",
      deviceType: "PS5", description: "Fixture", preferredContact: "Email", sms_consent: false,
    }, {}, "");
    const issued = { received: id, number: "RF-000001", token };
    replies.push(issued, { ...issued, duplicate: true }, { ...issued, received: randomUUID() }, { ...issued, token: "invalid" });
    assert.equal((await intake())?.token, token);
    assert.deepEqual(await intake(), { number: issued.number, duplicate: true });
    assert.equal(await intake(), null);
    assert.equal((await intake())?.token, undefined);
    sent.length = 0;
    await reportMailReceipt(id, new Headers({ "x-pn-receipt": "accepted", "x-pn-receipt-id": receipt }));
    await reportMailReceipt(id, new Headers({ "x-pn-receipt": "accepted", "x-pn-receipt-id": "invalid" }));
    await reportMailReceipt(id);
    assert.deepEqual(sent, [
      { op: "mail_receipt", id, state: "accepted", receipt },
      { op: "mail_receipt", id, state: "accepted" },
      { op: "mail_receipt", id, state: "unknown" },
    ]);
  } finally {
    process.env = previous;
  }
});
