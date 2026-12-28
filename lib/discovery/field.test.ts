import {test} from "node:test";
import assert from "node:assert/strict";
import {editions,internationalOwned,story,customHunt,arranged,move} from "./field";
import {parseHub} from "../imports/hub";
import {dex} from "./index";

test("all default forms have stat facts and history",()=>{
 for(const p of dex){
 const entry=story(p.id);
 assert.equal(entry.values.length,6);
 assert.ok(entry.narrative&&!entry.narrative.includes("undefined")&&entry.kind);
 }
});
test("international index has seven languages and unique records",()=>{
 const rows=dex.flatMap(p=>editions(p.id));
 assert.equal(new Set(rows.map(r=>r.lang)).size,7);
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
});
test("Japanese print ownership requires edition, name and language",()=>{
 const cards=parseHub("Name,Quantity,Number,Set,Language\nピカチュウ,2,35,PMCG1,JP","A","Pokemon");
 assert.equal(internationalOwned(25,cards).size,1);
 for(const patch of [{language:"English"},{number:"36"},{name:"Pikachu"},{set:"Promo"}]){
 assert.equal(internationalOwned(25,[{...cards[0],...patch}]).size,0);
 }
});
test("hunt filters non-species and deduplicates targets",()=>{
 assert.deepEqual(customHunt(" Test ",[25,25,133,0]).ids,[25,133]);
 assert.throws(()=>customHunt("",[1]));
 assert.throws(()=>customHunt("Empty",[]));
});
test("binder preserves order, drops departed cards and adds new ones",()=>{
 const order=arranged(["a","b","c"],["b","x","a"]);
 assert.deepEqual(order,["b","a","c"]);
 assert.deepEqual(move(order,0,2),["a","c","b"]);
 assert.deepEqual(move(order,-1,1),order);
});
