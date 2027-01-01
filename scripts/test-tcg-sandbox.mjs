// Node 24. Never load production configuration or connect to the storefront database.
import assert from "node:assert/strict";
import { randomUUID as uuid } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { paidOrder } from "../lib/commerce/square.ts";

const token = process.env.TCG_SQUARE_SANDBOX_TOKEN?.trim();
const money = (amount) => ({ amount, currency: "USD" });
const reference = uuid();
async function api(path, body) {
  const response = await fetch(
    "https://connect.squareupsandbox.com/v2/" + path,
    {
      method: body ? "POST" : "GET",
      redirect: "error",
      signal: AbortSignal.timeout(15000),
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: body ? JSON.stringify(body) : undefined,
    },
  );
  const json = await response.json();
  if (!response.ok || json.errors?.length)
    throw Error(
      path.split("/")[0] +
        " " +
        response.status +
        " " +
        (json.errors ?? []).map((e) => e.code).join(","),
    );
  return json;
}
async function until(read, accept, label) {
  for (let i = 0; i < 25; i++) {
    const value = await read();
    if (accept(value)) return value;
    await wait(2000);
  }
  throw Error("Timed out checking " + label);
}
async function run() {
  if (!token)
    throw Error("Missing TCG_SQUARE_SANDBOX_TOKEN. No Square requests made.");
  const loc = (await api("locations")).locations.find(
    (l) => l.status === "ACTIVE" && l.currency === "USD" && l.country === "US",
  );
  assert(loc, "Active US Sandbox location required");
  const location_id = loc.id;
  const created = await api("catalog/batch-upsert", {
    idempotency_key: uuid(),
    batches: [
      {
        objects: [
          {
            type: "ITEM",
            id: "#test",
            item_data: {
              name: "PixelNationTCG QA " + reference,
              variations: [
                {
                  type: "ITEM_VARIATION",
                  id: "#pack",
                  item_variation_data: {
                    item_id: "#test",
                    name: "Test pack",
                    track_inventory: true,
                    pricing_type: "FIXED_PRICING",
                    price_money: money(699),
                  },
                },
              ],
            },
          },
        ],
      },
    ],
  });
  const mapped = (id) =>
    created.id_mappings.find((m) => m.client_object_id === id)?.object_id;
  const item = mapped("#test");
  assert(item, "Missing test item ID");
  try {
    const catalog_object_id = mapped("#pack");
    assert(catalog_object_id, "Missing test variation");
    const count = async () => {
      const out = await api(
        "inventory/" +
          encodeURIComponent(catalog_object_id) +
          "?location_ids=" +
          encodeURIComponent(location_id),
      );
      const row = out.counts?.find(
        (c) =>
          c.location_id === location_id &&
          c.catalog_object_id === catalog_object_id &&
          c.state === "IN_STOCK",
      );
      return row ? Number(row.quantity) : null;
    };
    await api("inventory/changes/batch-create", {
      idempotency_key: uuid(),
      changes: [
        {
          type: "PHYSICAL_COUNT",
          physical_count: {
            catalog_object_id,
            location_id,
            state: "IN_STOCK",
            quantity: "2",
            occurred_at: new Date().toISOString(),
          },
        },
      ],
    });
    await until(count, (n) => n === 2, "initial stock");
    console.log("Sandbox stock confirmed at 2");
    const { order } = await api("orders", {
      idempotency_key: uuid(),
      order: {
        location_id,
        reference_id: reference,
        line_items: [
          { catalog_object_id, quantity: "1", base_price_money: money(699) },
        ],
        taxes: [
          {
            name: "QA tax",
            percentage: "8.5",
            type: "ADDITIVE",
            scope: "ORDER",
          },
        ],
        pricing_options: {
          auto_apply_taxes: false,
          auto_apply_discounts: false,
        },
        fulfillments: [
          {
            type: "PICKUP",
            state: "PROPOSED",
            pickup_details: {
              schedule_type: "ASAP",
              recipient: { display_name: "Sandbox QA" },
            },
          },
        ],
      },
    });
    assert.deepEqual(order.total_money, money(758), "Unexpected amount");
    const { payment } = await api("payments", {
      source_id: "cnon:card-nonce-ok",
      idempotency_key: uuid(),
      location_id,
      order_id: order.id,
      amount_money: money(758),
      autocomplete: true,
    });
    assert(
      payment?.id &&
        payment.order_id === order.id &&
        payment.location_id === location_id,
      "Unexpected payment",
    );
    try {
      assert.equal(payment.status, "COMPLETED");
      const matches = async () => {
        const { order: o } = await api("orders/" + order.id);
        const { payment: p } = await api("payments/" + payment.id);
        return paidOrder(
          {
            ...o,
            referenceId: o.reference_id,
            locationId: o.location_id,
            totalMoney: o.total_money,
            tenders: o.tenders?.map((t) => ({
              id: t.id,
              paymentId: t.payment_id,
            })),
          },
          {
            ...p,
            orderId: p.order_id,
            locationId: p.location_id,
            amountMoney: p.amount_money,
            refundIds: p.refund_ids,
            refundedMoney: p.refunded_money,
          },
          reference,
          location_id,
        );
      };
      await until(matches, Boolean, "store payment verification");
      console.log("Sandbox $7.58 verified by storefront payment validator");
      await until(count, (n) => n === 1, "one unit deducted by Square");
      console.log("Sandbox inventory deduction confirmed 2 to 1");
    } finally {
      if (payment.status === "COMPLETED") {
        const { refund } = await api("refunds", {
          idempotency_key: uuid(),
          payment_id: payment.id,
          amount_money: money(758),
          reason: "PixelNationTCG Sandbox verification",
        });
        assert(refund?.id, "Missing refund ID");
        const done = await until(
          async () => (await api("refunds/" + refund.id)).refund,
          (r) => r?.status === "COMPLETED",
          "refund",
        );
        assert.equal(done.payment_id, payment.id);
        assert.deepEqual(done.amount_money, money(758));
        console.log(
          "Full Sandbox refund verified. Observed stock after refund",
          await count(),
        );
      }
    }
  } finally {
    const removed = await api("catalog/batch-delete", { object_ids: [item] });
    assert(
      removed.deleted_object_ids?.includes(item),
      "Check Sandbox test item cleanup",
    );
    console.log("Removed temporary Sandbox item");
  }
}
run().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
