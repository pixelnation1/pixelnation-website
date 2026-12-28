import assert from "node:assert/strict";
import test from "node:test";
import { parseCollection, validUnitPrice } from "./tcgplayer";

test("classic scanner CSV preserves quoted names, collector numbers and finish", () => {
  const [row] = parseCollection('\uFEFFQuantity,Name,Card Number,Printing,Condition,Language,Product ID\r\n2,"Mew, ""Promo""",53/108,Holofoil,NM,EN,123\r\n');
  assert.equal(row.name, 'Mew, "Promo"');
  assert.equal(row.number, "53/108");
  assert.equal(row.condition, "Near Mint");
  assert.equal(row.finish, "Holofoil");
  assert.equal(row.price, "");
});

test("mobile export uses product ID, scanned quantity and per-card price", () => {
  const [row] = parseCollection("Product ID,TCGplayer Id,Product Line,Set Name,Product Name,Number,TCG Market Price,Total Quantity,Add to Quantity,TCG Marketplace Price\n123,999,Magic,WPN,Palladium Myr (Retro Frame),3,0.35,,2,");
  assert.equal(row.productId, "123");
  assert.equal(row.price, "0.35");
  assert.equal(row.quantity, "2");
});

test("rejects incomplete quotes and flags misaligned rows", () => {
  assert.throws(() => parseCollection('Quantity,Name\n1,"Mew'));
  assert.ok(parseCollection("Quantity,Name\n1,Mew,extra")[0].issue);
});

test("scanner prices round to cents and sellers can enter cents without a leading zero", () => {
  const rows = parseCollection("Quantity,Name,TCG Market Price\n1,Stomping Ground,6.5516\n1,Tie,1.005");
  assert.deepEqual(rows.map(row => row.price), ["6.55", "1.01"]);
  assert.equal(validUnitPrice(".50"), true);
  assert.equal(validUnitPrice("0"), false);
});
