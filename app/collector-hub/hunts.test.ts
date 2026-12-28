import {test} from "node:test";
import assert from "node:assert/strict";
import {buildHunt,type Listings} from "./hunts";

const card={game:"Pokemon",name:"Pikachu",number:"58",language:"English",set:"Base",finish:"",condition:""};
const offer={card,handle:"them",kind:"offer" as const,id:"a",listed:true,price:null};
const board:Listings={visible:true,blocked:false,me:"me",stockDate:"",stock:[{...card,price:"4",qty:1}],posts:[
 {...offer,id:"mine",kind:"want",handle:"me",listed:false,price:5},offer,{...offer,id:"b",listed:false},{...offer,id:"c",handle:"me"}]};
test("Only public offers from other people appear for eligible members",()=>{
 const row=buildHunt({cards:[]},board).rows[0];
 assert.deepEqual(row.trades,[offer]);
 for(const patch of [{visible:false},{blocked:true}])assert.equal(buildHunt({cards:[]},{...board,...patch}).rows[0].trades.length,0);
});
test("Stock respects price, quantity, edition and language",()=>{
 for(const patch of [{price:"6"},{price:""},{qty:0},{language:"Japanese"},{number:"59"},{set:"Jungle"}]){
  const result=buildHunt({cards:[]},{...board,stock:[{...board.stock[0],...patch}]});
  assert.equal(result.rows[0].store.length,0);
 }
});
test("Seen matches stay quiet until a new listing appears",()=>{
 const row=buildHunt({cards:[]},board).rows[0];
 assert.ok(row.fresh);
 const lib={cards:[],seenMatches:row.ids};
 assert.equal(buildHunt(lib,board).rows[0].fresh,false);
 assert.ok(buildHunt(lib,{...board,posts:[...board.posts,{...offer,id:"new"}]}).rows[0].fresh);
});
test("Set goal and guide deduplicate a wishlist target",()=>{
 const lib={cards:[],goal:{edition:"en/base1",count:9},guide:{target:25,stars:[],artists:[],wants:["base1-58"]}};
 const result=buildHunt(lib,board);
 assert.equal(result.rows.length,102);
 assert.equal(result.rows.filter(r=>r.card.name==="Pikachu").length,1);
});

import {searchHunt,searchKey} from "./hunts";
const saved={query:" PIKACHU ",tab:"In store",max:400};
test("Saved searches match case and accents, including exact price ceilings",()=>{
 const {rows}=buildHunt({cards:[]},board);
 assert.equal(searchKey(saved),searchKey({...saved,query:"pikachú"}));
 assert.equal(searchHunt(rows,saved).length,1);
 assert.equal(searchHunt(rows,{...saved,max:399}).length,0);
 assert.equal(searchHunt(rows,{...saved,query:"Raichu"}).length,0);
});
test("New trade offers do not light up a seen store search and vice versa",()=>{
 const row=buildHunt({cards:[]},board).rows[0];
 for(const storeSeen of [true,false]){
 const {rows}=buildHunt({cards:[],seenMatches:row.ids.filter(k=>k.startsWith("trade:")!==storeSeen)},board);
 assert.equal(searchHunt(rows,saved)[0].fresh,!storeSeen);
 assert.equal(searchHunt(rows,{...saved,tab:"For trade",max:null})[0].fresh,storeSeen);
 }
});
test("Saved searches recompute on restock without exposing unknown or higher prices",()=>{
 const stock=["","4.50","3.50"].map(price=>({...board.stock[0],price}));
 const {rows}=buildHunt({cards:[]},{...board,stock});
 assert.deepEqual(searchHunt(rows,saved)[0].store.map(c=>c.price),["3.50"]);
 assert.equal(searchHunt(buildHunt({cards:[]},{...board,stock:[]}).rows,saved).length,0);
});
