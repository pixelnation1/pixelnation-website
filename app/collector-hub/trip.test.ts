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
