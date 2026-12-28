import {test} from "node:test";
import assert from "node:assert/strict";
import {collection,defaults,dex,goals,prints} from "./index";
import {parseHub} from "../imports/hub";

test("snapshot reference integrity",()=>{
 assert.equal(dex.length,1025);
 assert.equal(new Set(prints.map(p=>p.id)).size,prints.length);
 assert.ok(prints.every(p=>p.ids.every(id=>dex[id-1])));
 assert.ok(dex.every(p=>p.types.length&&p.abilities.length));
 assert.equal(dex[24].parent,172);
 assert.equal(dex[899].region,"hisui");
});
test("language and missing editions",()=>{
 const cards=parseHub("Quantity,Name,Set,Number,Language\n5,Pikachu,Base Set,058/102,English\n1,Pikachu,Base,58,JP","A","Pokemon");
 const result=collection([...cards,{...cards[0],binder:"B",language:"EN"}]);
 assert.equal(result.langs.size,2);
 assert.equal(result.speciesOwned.size,1);
 assert.deepEqual([...result.owned],["base1-58"]);
 assert.equal(result.unresolved,1);
 assert.equal(collection([cards[1]]).owned.size,0);
 assert.equal(goals(result,defaults)[1].count,1);
});
test("single species are not complete evolution families",()=>{
 const cards=parseHub("Quantity,Name\n1,Mew\n1,Bulbasaur\n1,Ivysaur\n1,Venusaur","A","Pokemon");
 assert.equal(collection(cards.slice(0,3)).complete,0);
 assert.equal(collection(cards).complete,1);
 assert.equal(collection(cards).owned.size,0);
});
