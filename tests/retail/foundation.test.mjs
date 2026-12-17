import assert from "node:assert/strict";
import test from "node:test";
import { parseCollection } from "../../lib/retail/tcgplayer.ts";
import { reviewImportRows } from "../../lib/retail/intake-review.ts";
import { searchCatalog } from "../../lib/retail/catalog-client.ts";

test("classic scanner CSV preserves identity and condition", () => {
  const [row] = parseCollection('\uFEFFQuantity,Name,Card Number,Printing,Condition,Language,Product ID\r\n2,"Mew, ""Promo""",53/108,Holofoil,NM,EN,123\r\n');
  assert.equal(row.name, 'Mew, "Promo"');
  assert.equal(row.number, "53/108");
  assert.equal(row.condition, "Near Mint");
  assert.equal(row.finish, "Holofoil");
});
test("mobile export uses scanned quantity and per-card price", () => {
  const [row] = parseCollection("Product ID,TCGplayer Id,Product Line,Set Name,Product Name,Number,TCG Market Price,Total Quantity,Add to Quantity,TCG Marketplace Price\n123,999,Magic,WPN,Palladium Myr (Retro Frame),3,0.35,,2,");
  assert.equal(row.productId,"123"); assert.equal(row.quantity,"2"); assert.equal(row.price,"0.35");
});
test("parse round-off and invalid quoting", () => {
  assert.deepEqual(parseCollection("Quantity,Name,TCG Market Price\n1,Stomping Ground,6.5516\n1,Tie,1.005").map(r=>r.price),["6.55","1.01"]);
  assert.throws(()=>parseCollection('Quantity,Name\n1,"Mew'));
});
test("review rejects noninteger and negative quantities and malformed rows", () => {
  const [a,b,c] = reviewImportRows(parseCollection("Quantity,Name\n-1,Card\n1.5,Card\n2,Card,extra"));
  assert.equal(a.quantityNumber,null); assert.equal(b.quantityNumber,null);
  assert.ok(c.blockingIssues.length);
});
test("review keeps dollar amounts as integer cents and flags missing variants",()=>{
  const [a,b] = reviewImportRows(parseCollection("Quantity,Name,Product ID,Condition,Printing,Language,Market Price\n2,Card,123,NM,Foil,EN,.50\n1,Other,,,,,"));
  assert.equal(a.unitPriceCents,50); assert.equal(a.quantityNumber,2); assert.deepEqual(a.warnings,[]);
  assert.equal(b.unitPriceCents,null); assert.ok(b.warnings.length>=4);
});
test("review rejects oversized row batches",()=>{
  const [row]=parseCollection("Quantity,Name\n1,Card");
  assert.throws(()=>reviewImportRows(Array.from({length:5001},()=>row)));
});
test("catalog request is scoped and mapped to reference-only fields", async()=>{
  const result=await searchCatalog("Sol Ring", async(url,init)=>{
    assert.equal(url.hostname,"www.tcgkingdoms.com");
    assert.equal(url.searchParams.get("q"),"Sol Ring");
    assert.equal(url.searchParams.get("limit"),"10");
    assert.equal(init.redirect,"error");
    return Response.json({results:[{id:"card-1",name:"Sol Ring",game:"Magic",setName:"Example",productType:"Single Card",quantity:100}],totalCount:1,hasMore:false});
  });
  assert.equal(result.ok,true); assert.equal(result.products[0].name,"Sol Ring");
  assert.equal("quantity" in result.products[0],false);
});
test("catalog recognizes sealed products", async()=>{
  const result=await searchCatalog("Booster Box", async()=>Response.json({results:[{id:"sealed-1",name:"Booster Box",game:"Pokemon",setName:"Example",productType:"Sealed Product"}],totalCount:1,hasMore:false}));
  assert.equal(result.ok,true); assert.equal(result.products[0].productType,"Sealed Product");
});
test("catalog unavailable is not confused with empty search",async()=>{
  assert.deepEqual(await searchCatalog("Sol Ring",async()=>new Response("error",{status:500})),{ok:false,reason:"unavailable"});
  assert.deepEqual(await searchCatalog("Sol Ring",async()=>{throw Error("no connection")}),{ok:false,reason:"unavailable"});
  assert.deepEqual(await searchCatalog("Sol Ring",async()=>Response.json({results:[],totalCount:0,hasMore:false})),{ok:true,products:[],totalCount:0,hasMore:false});
});
test("catalog rejects malformed response and bad query",async()=>{
  assert.deepEqual(await searchCatalog("Sol Ring",async()=>Response.json({error:"fetch failed"})),{ok:false,reason:"invalid_response"});
  assert.deepEqual(await searchCatalog(" ",async()=>{throw Error("must not call")}),{ok:false,reason:"invalid_query"});
});
