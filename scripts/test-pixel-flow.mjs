import assert from "node:assert/strict";
import {parseFlow,routeCategory} from "../lib/pixel-flow.ts";
import {pixelLinks} from "../lib/pixel-links.ts";
for(const path of Object.values(pixelLinks)){
 const {pathname}=new URL(path,"https://www.pixelnation.co");
 assert(routeCategory(pathname,"pixel"),path);
 assert(!routeCategory(pathname,null));
}
for(const bad of [null,"repair:abc","private:x","admin:"+crypto.randomUUID(),"repair:"+crypto.randomUUID()+":extra"])assert(!parseFlow(bad));
for(const category of ["callback","wanted","question","status"]){
 assert.equal(routeCategory("/chat/"+category,null),category);
 assert.equal(parseFlow(category+":"+crypto.randomUUID()).category,category);
}
console.log("All Pixel handoff paths and invalid flows passed");
