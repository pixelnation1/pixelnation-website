// Run with @electric-sql/pglite installed in an isolated test workspace.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
const a = crypto.randomUUID(),
  spool = crypto.randomUUID();
await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
create schema auth;create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
create table profiles(id uuid primary key,account_status text);
insert into auth.users values('${a}','owner@example.test',now());insert into profiles values('${a}','active');grant select on profiles to service_role;`);
const dir = "supabase/migrations/";
for (const name of readdirSync(dir)
  .sort()
  .filter((n) =>
    /_(pixelnation_print_lab|print_lab_stock|print_lab_pickup|print_production|print_deposits)\.sql$/.test(
      n,
    ),
  )) {
  await db.exec(
    readFileSync(dir + name, "utf8").replace(
      /lower\(u.email\)='[^']+'/,
      "lower(u.email)='owner@example.test'",
    ),
  );
}
await db.exec(`set role service_role; insert into print_lab_spools(id,label,grams,kg_cents,low_grams,actor) values('${spool}','PLA',100,2000,10,'${a}');
insert into print_fulfillment(order_id,reference,items,units) values('sale',gen_random_uuid(),'deck box',1);`);
const run = async (b) =>
  (await db.query("select print_produce($1,$2) id", [a, JSON.stringify(b)]))
    .rows[0].id;
const ticket = { action: "queue", order: "sale" };
await assert.rejects(run(ticket));
await db.exec("update print_fulfillment set state='paid'");
const id = await run(ticket);
await assert.rejects(run(ticket));
await run({ id, action: "start", version: 1, printer: "Kobra X" });
const failure = {
  id,
  action: "fail",
  version: 2,
  minutes: 30,
  spool,
  grams: 20,
  expenses: 50,
  revenue: 0,
  reason: "lifted",
};
await assert.rejects(run({ ...failure, grams: 101 }));
await run(failure);
await assert.rejects(run(failure));
await run({ id, action: "start", version: 3, printer: "Printer 2" });
await run({
  ...failure,
  version: 4,
  action: "finish",
  grams: 60,
  revenue: 1200,
  reason: "",
});
const row = async (q) => (await db.query(q)).rows[0];
assert.equal((await row("select stage from print_lab_jobs")).stage, "Ready");
assert.equal((await row("select grams from print_lab_spools")).grams, 20);
assert.equal(
  Number(
    (await row("select sum(revenue-material-expenses) profit from print_runs"))
      .profit,
  ),
  940,
);
await db.exec(
  "insert into print_fulfillment(order_id,reference,items,units,state) values('second',gen_random_uuid(),'stand',1,'paid')",
);
const second = await run({ ...ticket, order: "second" });
await db.exec(
  "update print_fulfillment set state='review' where order_id='second'",
);
await assert.rejects(
  run({ id: second, action: "start", version: 1, printer: "Printer 2" }),
);
await assert.rejects(
  db.query(
    "update print_lab_jobs set stage='Ready',version=version+1 where id=$1",
    [second],
  ),
  /Check refund/,
);
console.log(
  "Passed payment gate, duplicate dispatch, insufficient stock rollback, retry, waste, cost, refund hold and completion.",
);
for (const mode of ["paid", "cancel", "mismatch", "refund-first"]) {
  const id = crypto.randomUUID();
  await db.query(
    "insert into print_lab_jobs(id,customer,email,source,title) values($1,'Demo','demo@example.test','website','Box')",
    [id],
  );
  await db.query(
    "update print_lab_jobs set actor=$1,stage='Quoted',version=2,quote_cents=2499,offer_deposit=true where id=$2",
    [a, id],
  );
  const approve = async (price = 2499, email = "demo@example.test") =>
    (await db.query("select print_approve($1,2,$2,$3) key", [id, email, price]))
      .rows[0].key;
  await assert.rejects(approve(1200));
  await assert.rejects(approve(2499, "wrong@example.test"));
  const ref = await approve();
  assert.equal(await approve(), ref);
  await db.query("update print_deposits set order_id=$1 where job_id=$2", [
    mode,
    id,
  ]);
  const settle = async (refund = false) =>
    (
      await db.query("select print_settle($1,$2,$3,$4,$5) result", [
        mode,
        ref,
        "pay-" + mode,
        mode === "mismatch" ? 1249 : 1250,
        refund,
      ])
    ).rows[0].result;
  if (mode === "cancel")
    await db.query(
      "update print_lab_jobs set stage='Cancelled',version=3 where id=$1",
      [id],
    );
  if (mode === "refund-first") await settle(true);
  assert.equal(await settle(), mode === "paid" ? "paid" : "review");
  assert.equal(await settle(), mode === "paid" ? "paid" : "review");
  const job = async () =>
    (
      await db.query("select stage,version from print_lab_jobs where id=$1", [
        id,
      ])
    ).rows[0];
  if (mode === "paid") {
    assert.deepEqual(await job(), { stage: "Queued", version: 3 });
    assert.equal(await settle(true), "review");
    await assert.rejects(
      run({ id, action: "start", version: 4, printer: "Printer 2" }),
    );
  } else assert.notEqual((await job()).stage, "Queued");
}
console.log(
  "Passed approval, wrong price/email, replay, queue, cancellation and refunds",
);
await db.close();
