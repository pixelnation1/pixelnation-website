import assert from "node:assert/strict";
import test from "node:test";
import {DEMO_PRODUCTS} from "../../lib/retail/demo-store.ts";
import {parseCollection} from "../../lib/retail/tcgplayer.ts";
import {reviewImportRows} from "../../lib/retail/intake-review.ts";
import {referenceProducts,seedInventory,matchImport,commitImport,receive,adjustStock,editPricing,markReady,cents,stockKey,inventoryTotals} from "../../lib/retail/inventory-preview.ts";
const cat=referenceProducts(DEMO_PRODUCTS),time="2026-12-17T00:00:00.000Z";
const read=(csv)=>reviewImportRows(parseCollection(csv));
const header="Quantity,Name,Game,Set Name,Card Number,Printing,Condition,Language,Market Price\n";
const sol="2,Sol Ring,Magic,Commander Masters,703,Foil,NM,EN,20.45";
const pika="3,Pikachu,Pokemon,Scarlet & Violet—151,025/165,Normal,LP,EN,1.21";
const unknown="1,Unknown,Magic,Unknown,001,Normal,NM,EN,0.25";
const get=(s,id,condition)=>s.items.find(p=>p.ref.id===id&&(!condition||p.condition===condition));
test("matches exact collector data, normalizes game and printing, separates condition",()=>{
 const matches=matchImport(read(header+sol+"\n"+pika),cat);
 assert.deepEqual(matches.map(m=>m.ref.id),["sol-ring","pikachu"]);
 assert.equal(matches[1].condition,"Lightly Played");
});
test("wrong collector, unverified ID, language and finish hold rows",()=>{
 const rows=read(header+[sol.replace("703","702"),sol.replace("Foil","Normal"),sol.replace(",EN,",",JP,")].join("\n"));
 assert.ok(matchImport(rows,cat).every(m=>!m.ref));
 const withID=read(header.trim()+",Product ID\n"+sol+",12345");
 assert.match(matchImport(withID,cat)[0].issue,/Product ID/);
});
test("two identical candidates are not auto-matched",()=>{assert.match(matchImport(read(header+sol),[...cat,cat[0]])[0].issue,/Multiple/)});
test("invalid quantity cannot be matched",()=>{assert.equal(matchImport(read(header+sol.replace(/^2,/,"-2,")),cat)[0].ref,null)});
test("atomic import rejects unresolved rows unless expressly allowed",()=>{
 const initial=seedInventory(DEMO_PRODUCTS);const rows=read(header+sol+"\n"+unknown);
 assert.throws(()=>commitImport(initial,rows,cat,false,time),/unmatched/i);
 assert.equal(get(initial,"sol-ring").quantity,3);
 const next=commitImport(initial,rows,cat,true,time);
 assert.equal(get(next,"sol-ring").quantity,5);assert.equal(next.audit.length,1);
});
test("existing retail price retained, new condition variant is draft with independent quantity",()=>{
 const initial=seedInventory(DEMO_PRODUCTS);
 const next=commitImport(initial,read(header+sol+"\n"+pika),cat,false,time);
 assert.equal(get(next,"sol-ring").retailCents,2199);
 assert.equal(get(next,"sol-ring").referenceCents,2045);
 assert.equal(get(next,"pikachu","Near Mint").quantity,8);
 const newVariant=get(next,"pikachu","Lightly Played");
 assert.equal(newVariant.quantity,3);assert.equal(newVariant.retailCents,null);assert.equal(newVariant.ready,false);
 assert.equal(newVariant.referenceCents,121);assert.equal(next.audit.length,2);
});
test("batch fingerprint blocks repeat even with row order and reference price changes",()=>{
 const initial=seedInventory(DEMO_PRODUCTS);
 const next=commitImport(initial,read(header+sol+"\n"+pika),cat,false,time);
 assert.throws(()=>commitImport(next,read(header+pika+"\n"+sol.replace("20.45","21.56")),cat,false,time),/already imported/);
});
test("failed later row leaves original state unmodified",()=>{
 const initial=seedInventory(DEMO_PRODUCTS);const rows=read(header+sol+"\n"+pika.replace(/^3,/,"100000,")+"\n"+pika);
 assert.throws(()=>commitImport(initial,rows,cat,false,time),/maximum/);
 assert.equal(get(initial,"sol-ring").quantity,3);assert.equal(initial.audit.length,0);
});
test("manual receipt supports sealed and accessories; rejects invalid variants",()=>{
 const initial=seedInventory(DEMO_PRODUCTS),sealed=cat.find(p=>p.type==="Sealed"),accessory=cat.find(p=>p.type==="Accessories");
 const next=receive(receive(initial,sealed,sealed.condition,sealed.language,5,"test",time),accessory,accessory.condition,accessory.language,2,"test",time);
 assert.equal(get(next,sealed.id).quantity,get(initial,sealed.id).quantity+5);
 assert.equal(get(next,accessory.id).quantity,get(initial,accessory.id).quantity+2);
 assert.throws(()=>receive(next,sealed,"Near Mint","EN",1,"test",time));
});
test("adjustment rejects negative stock and missing reason; zero stock clears readiness",()=>{
 const initial=seedInventory(DEMO_PRODUCTS),p=get(initial,"sol-ring");
 assert.throws(()=>adjustStock(initial,p.key,-4,"sale",time));assert.throws(()=>adjustStock(initial,p.key,-1,"",time));
 const next=adjustStock(initial,p.key,-3,"sold",time);
 assert.equal(get(next,"sol-ring").quantity,0);assert.equal(get(next,"sol-ring").ready,false);
 assert.throws(()=>markReady(next,p.key,true,time));assert.equal(next.audit[0].kind,"adjust");
});
test("new variant needs actual selling price; cents validates precision and bounds",()=>{
 const initial=seedInventory(DEMO_PRODUCTS);
 const next=commitImport(initial,read(header+pika),cat,false,time);const p=get(next,"pikachu","Lightly Played");
 assert.throws(()=>markReady(next,p.key,true,time));assert.throws(()=>editPricing(next,p.key,-1,0,time));
 assert.equal(cents("1.005"),null);assert.equal(cents("1.25"),125);assert.equal(cents("0",true),0);assert.equal(cents("0"),null);
 const priced=editPricing(next,p.key,175,50,time),ready=markReady(priced,p.key,true,time);
 assert.equal(get(ready,"pikachu","Lightly Played").ready,true);assert.equal(ready.audit.length,3);
 const draft=editPricing(ready,p.key,null,50,time);assert.equal(get(draft,"pikachu","Lightly Played").ready,false);
});
test("inventory stats and variant key distinguish condition and language",()=>{
 const initial=seedInventory(DEMO_PRODUCTS),p=cat[0];assert.notEqual(stockKey(p,"Near Mint","EN"),stockKey(p,"Lightly Played","EN"));
 assert.notEqual(stockKey(p,"Near Mint","EN"),stockKey(p,"Near Mint","JP"));
 assert.equal(inventoryTotals(initial).units,DEMO_PRODUCTS.reduce((n,p)=>n+p.stock,0));
});
