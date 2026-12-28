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

import {savedPairs,printProgress,pairKey} from "./links";
test("Saved pairs preserve the chosen order and reject reverse duplicates",()=>{
 assert.deepEqual(savedPairs([[133,25],[25,133],[1,2]]),[[133,25],[1,2]]);
 assert.equal(pairKey([1,2]),pairKey([2,1]));
});
test("Old profiles and out-of-range or identical pairs are safe",()=>{
 assert.deepEqual(savedPairs(),[]);
 assert.deepEqual(savedPairs([[25,25],[1,1026],[0,1],[1.5,2],[1,1025]]),[[1,1025]]);
});
test("Progress counts each English print once, excludes owned wants and handles multi-species cards",()=>{
 const rows=[{id:"a",ids:[1,2]},{id:"b",ids:[1]},{id:"c",ids:[2]}];
 assert.deepEqual(printProgress(rows,1,new Set(["a"]),["a","b","c"]),{total:2,have:1,missing:1,marked:1});
 assert.equal(printProgress(rows,2,new Set(["a"]),[]).have,1);
 assert.equal(printProgress(rows,3,new Set(),[]).missing,0);
});
import {pairList,pairCsv} from "./links";
const base={name:"Pikachu",set:"Base",setId:"base1",number:"58",artist:"A"};
const catalog=[{...base,id:"x",ids:[25]},{...base,name:"Eevee",id:"y",ids:[133],set:"Jungle",setId:"ju"},{...base,id:"z",ids:[25,133]},{...base,id:"a",ids:[6]}];
test("Combined checklist counts shared prints once and ignores other species",()=>{
 const list=pairList(catalog,[25,133],new Set(["x"]),["x","y"],"","","Missing");
 assert.deepEqual(list.counts,{Missing:2,Wanted:1,Owned:1,All:3});
 assert.deepEqual(list.rows.map(p=>p.id),["y","z"]);
});
test("Name, set and want status combine regardless of comparison order",()=>{
 const list=pairList(catalog,[133,25],new Set(),["y"],"ÉEVEE","ju","Wanted");
 assert.deepEqual(list.rows.map(p=>p.id),["y"]);
 assert.equal(list.sets.length,2);
});
test("Pair export quotes formulas and omits private fields",()=>{
 const rows=[{...catalog[0],artist:'=X,"Y"',binder:"Private",price:"9.99"}];
 const csv=pairCsv(rows);
 assert.ok(csv.includes("'=X")&&csv.includes('""Y""'));
 assert.ok(!csv.includes("Private")&&!csv.includes("9.99"));
});

import {pairSets} from "./links";
test("Pair set progress counts a shared print once and excludes owned wants",()=>{
 const sets=pairSets(catalog,[25,133],new Set(["x","y"]),["x","z","a"]);
 assert.deepEqual(sets.map(s=>[s.total,s.have,s.missing,s.wanted]),[[2,1,1,1],[1,1,0,0]]);
 assert.deepEqual(sets,pairSets(catalog,[133,25],new Set(["x","y"]),["x","z"]));
});
test("Separate codes keep identically named sets distinct and prioritize fewer missing prints",()=>{
 const sets=pairSets([...catalog,{...catalog[0],id:"extra",setId:"extra"}],[25,133],new Set(),["extra"]);
 assert.equal(sets.length,3);
 assert.equal(sets[0].code,"extra");
 assert.equal(sets[2].missing,2);
 assert.deepEqual(pairSets(catalog,[1,2],new Set(),[]),[]);
});
