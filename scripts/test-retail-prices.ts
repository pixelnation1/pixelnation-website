import assert from "node:assert/strict";
import {matchPrice,repairs} from "../lib/price-match";
import {checkedRates,retail} from "../lib/retail-rates";
import {mailSelection} from "../lib/mail-selection";
const ids=(s:string)=>matchPrice(s)?.map(x=>x.model+"|"+x.item.id);
const message="i am needing an iphone 16 pro screen repair";
assert.deepEqual(ids(message),["iPhone 16 Pro|lcd","iPhone 16 Pro|oled"]);
assert.equal(ids("iPhone 16 pro max battery")?.[0],"iPhone 16 Pro Max|battery");
assert.equal(ids("PS5 hdmi repair")?.[0],"PlayStation 5|hdmi");
assert.equal(ids("Samsung S24 Ultra screen")?.at(-1),"Galaxy S24 Ultra|oled");
for(const s of ["iPhone 16 Ultra screen","iPhone 16 or iPhone 17 screen","iPhone 16 Pro","iPhone 18 screen","iPhone 16 pro vs pro max screen","PS5 slim HDMI","iPhone 16 Pro back glass screen"]) {
 if(s.includes("back glass"))assert.equal(ids(s)?.[0],"iPhone 16 Pro|glass");else assert.equal(ids(s),undefined,s)
}
const rows=repairs.filter(r=>r.item.price);
const cents=Object.fromEntries(rows.map(r=>[r.model+"|"+r.item.id,Math.round(r.item.price!*100)]));
assert.equal(Object.keys(cents).length,rows.length);
const rates=checkedRates({revision:1,cents});assert(rates);
for(const r of rows)assert.equal(retail(r.item,r.model,rates).price,r.item.price);
const row=matchPrice(message)![0];
cents["iPhone 16 Pro|lcd"]=15123;
assert.equal(retail(row.item,row.model,rates).price,151.23);
assert.equal(retail(row.item,row.model,null).price,null);
const mail={selectionCategory:"phone-repair",selectionIssue:"lcd",price:0.01};
assert.equal(mailSelection(mail,"Phone Repair",row.model,rates)?.price,151.23);
assert.equal(mailSelection(mail,"Phone Repair",row.model,null)?.price,null);
for(const bad of [0,-1,NaN,0.5,99999999,"100.00"])assert(!checkedRates({revision:1,cents:{"iPhone 16 Pro|lcd":bad}}));
console.log(rows.length,"catalog prices, model matching, changed rate, mail and failures passed");
