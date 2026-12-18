import test from "node:test";import assert from "node:assert/strict";
import {DEMO_PRODUCTS,DEFAULT_FILTERS,filterProducts,changeCart,cartTotals} from "../../lib/retail/demo-store.ts";
test("in-stock default hides zero quantity",()=>{assert.equal(filterProducts(DEMO_PRODUCTS,DEFAULT_FILTERS).length,11)});
test("search matches name and set terms",()=>{assert.deepEqual(filterProducts(DEMO_PRODUCTS,{...DEFAULT_FILTERS,query:"charizard obsidian"}).map(p=>p.id),["charizard"])});
test("category and product type are conjunctive",()=>{assert.deepEqual(filterProducts(DEMO_PRODUCTS,{...DEFAULT_FILTERS,game:"Pokémon",type:"Sealed"}).map(p=>p.id),["obsidian"])});
test("condition, rarity, printing and max price all filter",()=>{assert.deepEqual(filterProducts(DEMO_PRODUCTS,{...DEFAULT_FILTERS,condition:"Near Mint",rarity:"Common",finish:"Non-foil",maxPrice:"2"}).map(p=>p.id),["pikachu"])});
test("sort ascending by price",()=>{const r=filterProducts(DEMO_PRODUCTS,{...DEFAULT_FILTERS,inStock:false,sort:"price-asc"});assert.equal(r[0].id,"tower");assert.ok(r.every((p,i)=>i===0||r[i-1].priceCents<=p.priceCents))});
test("cart clamps to available quantity and prevents negative or out of stock",()=>{let c=changeCart({},DEMO_PRODUCTS[0],99);assert.equal(c["sol-ring"],3);c=changeCart(c,DEMO_PRODUCTS[0],-99);assert.deepEqual(c,{});assert.deepEqual(changeCart({},DEMO_PRODUCTS.find(p=>p.stock===0),1),{})});
test("totals use exact integer cents",()=>{let c=changeCart({},DEMO_PRODUCTS[0],2);c=changeCart(c,DEMO_PRODUCTS[1]);assert.deepEqual(cartTotals(c,DEMO_PRODUCTS),{count:3,subtotal:5297})});
