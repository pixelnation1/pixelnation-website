import {test} from "node:test";
import assert from "node:assert/strict";
import {csv,parseHub,merge,sortCards,checklist,dex} from "./hub";
const parse=(s:string)=>parseHub(s,"Main","Pokemon");
const batch=parse("Quantity,Name,Card Number,Set,Printing,Language\n2,Pikachu,58/102,Base,Normal,EN\n1,Bulbasaur,44/102,Base,Normal,EN\n1,ピカチュウ,3,Promo,Holo,JA\n1,Pikachu,58/102,Base,Normal,EN\n1,Switch,95,Base,,EN");
test("numeric dex, multiple languages and unassigned trainer",()=>{
 assert.deepEqual(sortCards(merge([],batch),"Dex").map(c=>c.dex),[1,25,25,0]);
 assert.equal(dex("Pikachu VMAX","Pokémon"),25);
 assert.equal(dex("Pikachu & Zekrom GX","Pokemon"),0);
 assert.equal(dex("Mew","Magic"),0);
});
test("merges exact copies, keeps languages, binders and variants",()=>{
 const c=batch[0];
 assert.equal(merge([],batch)[0].qty,3);
 assert.equal(merge([c],batch,true)[0].qty,3);
 assert.equal(merge([c],batch)[0].qty,5);
 assert.equal(merge([c],[{...c,language:"JA"},{...c,binder:"B"},{...c,finish:"Holo"}]).length,4);
});
test("round-trip and injection protection",()=>{
 assert.deepEqual(parse(csv(batch)),batch);
 assert.ok(csv([{...batch[0],name:"=SUM(1)"}]).includes("'=SUM"));
});
test("no partial import of malformed rows",()=>{
 for(const s of ["-1","1.5","0","1,extra","9999999"])assert.throws(()=>parse("Name,Quantity\nMew,1\nMew,"+s));
});
test("set checklist compares printed numbers, not Dex",()=>{
 const entries=["58","25"].map(cardNumber=>({name:"Pikachu",cardNumber,game:"Pokémon",setName:"Base"}));
 assert.deepEqual(checklist(batch,entries),{total:2,missing:entries.slice(1)});
});
