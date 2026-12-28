import {parseCollection,readCsv} from "./tcgplayer";
import {species} from "./species";

export const fold=(s:string)=>s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[’']/g,"").trim();
const names=new Map<string,number>();
species.forEach((aliases,i)=>aliases.forEach(a=>{
 const key=fold(a);
 names.set(key,names.has(key)&&names.get(key)!==i+1?0:i+1);
}));
export const gameKey=(s:string)=>/^pokemon(?: tcg| trading card game)?$/.test(fold(s))?"pokemon":fold(s);
export function dex(name:string,game:string){
 if(!/^pokemon(?:\s|$)/.test(fold(game)))return 0;
 const clean=fold(name).replace(/\s+\(.*\)$/,"").replace(/\s+-\s+\d[\d/]*$/,"")
 .replace(/^(?:alolan|galarian|hisuian|paldean|radiant|dark|light|mega|shining) /,"")
 .replace(/[- ]?(?:vmax|vstar|gx)$/,"").replace(/[- ](?:ex|v|break|lv\.x)$/,"");
 return names.get(clean) || names.get(fold(name)) || 0;
}
export type Card={name:string;game:string;set:string;number:string;finish:string;language:string;condition:string;productId:string;rarity:string;binder:string;qty:number;dex:number;price:string;trade:boolean};
export function key(c:Card){
 return JSON.stringify([gameKey(c.game),c.name,c.set,c.number,c.finish,c.condition,c.language,c.productId,c.binder].map(fold));
}
export function parseHub(text:string,binder:string,game:string){
 const {headers,rows}=readCsv(text);
 const fields=headers.map(h=>fold(h).replace(/[^a-z0-9]/g,""));
 if(new Set(fields.filter(Boolean)).size!==fields.filter(Boolean).length)throw Error("Remove duplicate column headings.");
 if(rows.length>10000)throw Error("Import at most 10,000 rows per file.");
 return parseCollection(text).map((r,i)=>{
 const field=(k:string)=>rows[i][fields.indexOf(k)]||"";
 const gameName=r.game||game.trim();
 if(!gameName)throw Error("Select a default game or include a Game column.");
 const override=field("nationaldex")||field("pokedexnumber");
 if(r.issue||!r.name||!/^\d+$/.test(r.quantity)||+r.quantity<1||+r.quantity>99999||rows[i].some(s=>s.length>1024)
 ||(override&&(!/^\d+$/.test(override)||+override>species.length)))throw Error("Check record "+r.row+". "+(r.issue||"Use a name, quantity 1–99999 and a valid optional National Dex."));
 return {name:r.name,game:gameName,set:r.set,number:r.number,finish:r.finish,language:r.language,condition:r.condition,productId:r.productId,rarity:r.rarity,binder:field("binder")||binder.trim()||"Main",qty:+r.quantity,dex:override?+override:dex(r.name,gameName),price:r.price,trade:false};
 });
}
export function merge(old:Card[],incoming:Card[],replace=false){
 const index=new Map(old.map(c=>[key(c),c]));
 const totals=new Map<string,Card>();
 for(const c of incoming){
 const k=key(c), before=totals.get(k);
 totals.set(k,{...c,qty:c.qty+(before?.qty||0)});
 }
 for(const [k,c] of totals){
 const prior=index.get(k);
 index.set(k,{...c,qty:c.qty+(replace?0:prior?.qty||0),trade:prior?.trade||false,price:c.price||prior?.price||"",dex:prior?.dex||c.dex});
 }
 const result=[...index.values()];
 if(result.length>10000||result.some(c=>c.qty>99999))throw Error("Collection exceeds 10,000 entries or 99,999 copies per entry.");
 return result;
}
const compare=new Intl.Collator("en",{numeric:true,sensitivity:"base"}).compare;
export function sortCards(cards:Card[],by:string){
 return [...cards].sort((a,b)=>(by==="Dex"?(a.dex||Infinity)-(b.dex||Infinity):by==="Name"?compare(a.name,b.name):by==="Quantity"?b.qty-a.qty:0)||compare(a.game,b.game)||compare(a.set,b.set)||compare(a.number,b.number)||compare(a.name,b.name)||compare(a.language,b.language)||compare(a.finish,b.finish));
}
export function csv(cards:Card[]){
 const lines=cards.map(c=>[c.game,c.name,c.qty,c.set,c.number,c.finish,c.language,c.condition,c.productId,c.rarity,c.dex,c.binder,c.price].map(v=>{
 const s=String(v);
 return '"'+(/^[\s]*[=+@-]/.test(s)?"'":"")+s.replace(/"/g,'""')+'"';
 }).join(","));
 return "\uFEFFGame,Name,Quantity,Set,Card Number,Printing,Language,Condition,Product ID,Rarity,National Dex,Binder,Price\r\n"+lines.join("\r\n");
}
export type Catalog={name:string;game:string;setName:string;cardNumber:string|null};
export function checklist(cards:Card[],catalog:Catalog[]){
 const id=(game:string,set:string,name:string,num:string)=>[gameKey(game),fold(set)==="base set"?"Base":set,name,num.split("/")[0].replace(/^0+(?=\d)/,"")].map(fold).join("|");
 const have=new Set(cards.map(c=>id(c.game,c.set,c.name,c.number)));
 const distinct=new Map(catalog.map(c=>[id(c.game,c.setName,c.name,c.cardNumber||""),c]));
 return {total:distinct.size,missing:[...distinct].filter(([k])=>!have.has(k)).map(([,v])=>v)};
}
