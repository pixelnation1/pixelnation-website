import {test} from "node:test";
import assert from "node:assert/strict";
import {plan,tripCsv,cents,cardId,type Trip} from "./trip";

const card={game:"Pokemon",name:"Pikachu",set:"Base",number:"58",condition:"",finish:"",language:"EN"};
const item={card,priority:true,found:false,paid:null};
const trip:Trip={budget:500,items:[item]};
test("Budget accepts cents and zero but rejects negative and malformed amounts",()=>{
 assert.equal(cents("0"),0);
 assert.equal(cents(".50"),50);
 assert.equal(cents("9.90"),990);
 assert.equal(cents(""),null);
 for(const bad of ["-1","0.001","NaN","1e7","Infinity"])assert.throws(()=>cents(bad));
});
test("Checklist keeps language and printing separate",()=>{
 assert.notEqual(cardId(card),cardId({...card,language:"FR"}));
 assert.notEqual(cardId(card),cardId({...card,finish:"Holo"}));
});
test("Uses one lowest price or explicitly counts an unpriced card",()=>{
 const row={card,price:null,source:"Wishlist",trades:[],ids:[],fresh:false,store:["5.99","","4.25"].map(price=>({...card,qty:2,price}))};
 assert.equal(plan(trip,[row]).estimate,425);
 assert.equal(plan(trip,[]).unpriced,1);
 assert.equal(plan(trip,[]).remaining,500);
});
test("Recorded spending and missing prices stay separate",()=>{
 const result=plan({...trip,items:[{...item,found:true,paid:651},{...item,found:true,card:{...card,name:"Raichu"}}]},[]);
 assert.equal(result.remaining,-151);
 assert.equal(result.unknown,1);
 assert.equal(result.estimate,0);
});
test("Exports escape spreadsheet formulas and exclude spending",()=>{
 const output=tripCsv({...trip,items:[{...item,found:true,paid:765,card:{...card,name:'=X,"test"'}}]});
 assert.ok(output.includes("'=X"));
 assert.ok(output.includes('""test""'));
 assert.ok(!output.includes("765")&&!output.includes("500"));
});

import {binderCopy,fileFind} from "./trip";
const find={...trip,items:[{...item,found:true,paid:325}]};
const copy=binderCopy(card," Kanto ");
test("File one private copy without copying spending or creating a listing",()=>{
 const next=fileFind(find,[],cardId(card),copy);
 assert.deepEqual([next.cards[0].price,next.cards[0].trade,next.cards[0].dex,next.cards[0].qty],["",false,25,1]);
 assert.equal(next.visit.items[0].filed,"Kanto");
 assert.equal(plan(next.visit,[]).spent,325);
 assert.throws(()=>fileFind(next.visit,next.cards,cardId(card),copy));
 assert.throws(()=>fileFind(trip,[],cardId(card),copy));
 assert.throws(()=>binderCopy(card,"  "));
});
test("Review edits and duplicate merges preserve the existing card and cost",()=>{
 const prior={...copy,price:"8",qty:2};
 const next=fileFind(find,[prior],cardId(card),copy);
 assert.equal(next.cards[0].qty,3);
 assert.equal(next.cards[0].price,"8");
 assert.equal(prior.qty,2);
 const variant=fileFind(find,[prior],cardId(card),{...copy,language:"Japanese"});
 assert.equal(variant.cards.length,2);
 assert.equal(variant.cards[1].language,"Japanese");
});

import {finishVisit,forgetVisit} from "./trip";
test("Closing carries priorities, drops undone costs and resets the budget",()=>{
 const next=finishVisit({...find,items:[...find.items,{...item,card:{...card,name:"Raichu"},paid:300}]},"today");
 assert.equal(next.items.length,1);
 assert.equal(next.items[0].priority,true);
 assert.equal(next.items[0].paid,null);
 assert.equal(next.budget,null);
 assert.equal(next.receipts?.[0].budget,500);
 assert.equal(next.receipts?.[0].pending,1);
 assert.equal(next.receipts?.[0].finds[0].paid,325);
 assert.throws(()=>finishVisit(next,"again"));
});
test("History retains reviewed variants and never includes a previous visit in a new receipt",()=>{
 const filed=fileFind(find,[],cardId(card),{...copy,finish:"Foil"});
 const first=finishVisit(filed.visit,"first");
 const second=finishVisit({...find,receipts:first.receipts},"second");
 assert.equal(second.receipts?.[1].finds[0].print?.finish,"Foil");
 assert.equal(second.receipts?.[1].finds[0].filed,"Kanto");
 assert.equal(second.receipts?.[0].date,"second");
 const clean=forgetVisit(second,second.receipts![0]);
 assert.deepEqual(clean,first);
 assert.equal(second.receipts?.length,2);
 assert.ok(!tripCsv(second).includes("Pikachu"));
});

import {visitStats} from "./trip";
test("Visit insights keep missing amounts separate from free finds and unbudgeted visits",()=>{
 const base={date:"2026-12-28",pending:0,budget:0};
 const free={...item,found:true,paid:0,filed:"Main"};
 const unknown={...free,paid:null};
 const stats=visitStats([{...base,finds:[free]},{...base,finds:[unknown]},
 {...base,finds:[unknown,{...free,paid:325,filed:"Kanto"}]},
 {...base,budget:null,finds:[{...free,paid:50}]}]);
 assert.deepEqual(stats,{found:5,filed:5,spent:375,missing:2,over:1,within:1,binders:[["Main",4],["Kanto",1]]});
});
test("No matches or deleted history produces zero totals",()=>{
 assert.equal(visitStats([]).spent,0);
 assert.deepEqual(visitStats([]).binders,[]);
 const visit=finishVisit(find,"today");
 assert.equal(visitStats(visit.receipts!).filed,0);
});

import {filePastFind,needsReview,updateReceipt} from "./trip";
test("Filing a historical card keeps an identical active pin separate and rejects repeats",()=>{
 const past={...finishVisit(find,"earlier"),items:[item]};
 const receipt=past.receipts![0];
 assert.equal(needsReview(receipt),true);
 const next=filePastFind(past,[],receipt,cardId(card),copy);
 assert.equal(next.cards.length,1);
 assert.equal(next.visit.items[0].filed,undefined);
 assert.equal(needsReview(next.visit.receipts![0]),false);
 assert.throws(()=>filePastFind(next.visit,next.cards,next.visit.receipts![0],cardId(card),copy));
 assert.throws(()=>filePastFind(next.visit,next.cards,receipt,cardId(card),copy));
});
test("Corrections recalculate totals while retaining the original binder and unrelated visits",()=>{
 const a=finishVisit(find,"first");
 const b=finishVisit({...find,receipts:a.receipts},"second");
 const r=b.receipts![0];
 const next=updateReceipt(b,r,{budget:0,finds:r.finds.map(i=>({...i,paid:0,filed:"Main"}))});
 assert.equal(next.receipts![1],a.receipts![0]);
 assert.equal(visitStats(next.receipts!).spent,325);
 assert.equal(visitStats(next.receipts!).within,2);
 assert.equal(needsReview(next.receipts![0]),false);
 assert.equal(needsReview({...r,finds:[{...r.finds[0],paid:null,filed:"Main"}]}),true);
});
