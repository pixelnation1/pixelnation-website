import assert from "node:assert/strict";
import { createLink, settings, verify, validCheckout, type Order } from "../lib/academy/manuals/square";
import { manuals } from "../lib/academy/manuals/catalog";

async function test() {
  const config = {environment:"sandbox", token:"test", location:"shop",origin:"https://example.org",base:"https://example.org"};
  const item = manuals[0];
  const row:Order = {id:"ref",buyer:"owner",sku:item.sku,cents:item.cents,environment:"sandbox",location:"shop",order_id:"order",checkout_url:null};
  const order = {id:"order",state:"COMPLETED",reference_id:"ref",location_id:"shop",tenders:[{payment_id:"payment"}]};
  const payment = {id:"payment",status:"COMPLETED",order_id:"order",location_id:"shop",amount_money:{amount:item.cents,currency:"USD"}};
  let changes = {}, orderChanges = {};
  const original = global.fetch;
  global.fetch = async (url,init) => {
    if (String(url).includes("payment-links")) {
      const body = JSON.parse(String(init?.body));
      assert.equal(body.idempotency_key,row.id);
      assert.equal(body.order.line_items[0].base_price_money.amount,item.cents);
      return Response.json({payment_link:{order_id:"order",url:"https://square.link/u/test"}});
    }
    return Response.json(String(url).includes("/orders/") ? {order:{...order,...orderChanges}} : {payment:{...payment,...changes}});
  };
  try {
    assert.equal((await createLink(config,row,item)).order_id,"order");
    assert(!validCheckout("https://square.link.example.org/test"));
    const check = () => verify(config,row,"owner",item.sku);
    assert.equal(await check(),"paid");
    assert.equal(await verify(config,row,"other",item.sku),"review");
    assert.equal(await verify(config,row,"owner",manuals[1].sku),"review");
    for (changes of [{refunded_money:{amount:1}},{status:"FAILED"},{order_id:"other"},{location_id:"other"},{amount_money:{amount:1,currency:"USD"}},{amount_money:{amount:item.cents,currency:"CAD"}}]) assert.equal(await check(),"review");
    changes={status:"PENDING"}; assert.equal(await check(),"pending");
    changes={}; orderChanges={reference_id:"wrong"}; assert.equal(await check(),"review");
    orderChanges={state:"DRAFT",tenders:[]}; assert.equal(await check(),"open");
    process.env.VERCEL_ENV="preview"; process.env.ACADEMY_MANUAL_CHECKOUT="production";
    assert.equal(settings(),null);
    console.log("Manual checkout and verification checks passed");
  } finally { global.fetch=original; }
}
void test();
