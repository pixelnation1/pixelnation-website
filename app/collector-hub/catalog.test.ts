import {test} from "node:test";
import assert from "node:assert/strict";
import {asCard,catalog,resolve,languages,owned} from "./catalog";

test("Base Set includes trainers and energy, matches padded numbers but separates languages",()=>{
 const base=resolve("en/base1")!;
 assert.equal(base.slots.length,102);
 const pika=asCard(base,base.slots.find(s=>s.number==="58")!);
 assert.equal(owned([pika,{...pika,number:"058/102",set:"Base Set"}],base).size,1);
 assert.equal(owned([{...pika,language:"French"},{...pika,language:""}],base).size,0);
 assert.equal(owned([pika],resolve("fr/base1")!).size,0);
});
test("Every language has a usable edition and an exact one-card round trip",()=>{
 for(const lang of Object.keys(languages)){
  const sets=catalog(lang);
  assert.ok(sets.length);
  for(const set of sets){
   const row=asCard(set,set.slots[0]);
   assert.equal(owned([row],set).size,1,lang+" "+set.code);
  }
  console.log(lang,sets.length,sets.reduce((n,s)=>n+s.slots.length,0));
 }
});
