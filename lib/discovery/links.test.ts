import {test} from "node:test";
import assert from "node:assert/strict";
import {startGuide,publicGuide} from "./links";
test("Public links keep only the two species numbers",()=>{
 const {species,compare}=startGuide({dex:"0025",compare:"133",binder:"Private",price:"5",email:"private"});
 assert.equal(publicGuide(species!,compare),"https://www.pixelnation.co/collector-hub?dex=25&compare=133");
});
test("Invalid, identical and repeated parameters cannot open a comparison",()=>{
 for(const dex of ["-1","0","1e2","1026",["1","25"],"25<script>"]){
 const r=startGuide({dex,compare:"10"});assert.equal(r.species,undefined);assert.equal(r.compare,undefined);
 }
 assert.equal(startGuide({dex:"25",compare:"25"}).compare,undefined);
});
test("All species links round trip",()=>{
 for(let n=1;n<=1025;n++)assert.equal(startGuide(Object.fromEntries(new URL(publicGuide(n)).searchParams)).species,n);
});
