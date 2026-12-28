import {gunzipSync,strFromU8} from "fflate";
import {globalCards} from "./international";
import {facts} from "./facts";
import {dex,prints,type Preferences} from "./index";
import {fold,gameKey,type Card} from "../imports/hub";

export const locales:Record<string,string>={ja:"Japanese","zh-tw":"Traditional Chinese",fr:"French",de:"German",es:"Spanish",it:"Italian",pt:"Portuguese"};
const codes:Record<string,string>={jpn:"ja",jp:"ja","zh-hant":"zh-tw","chinese traditional":"zh-tw",cht:"zh-tw",fre:"fr",fra:"fr",ger:"de",deu:"de",spa:"es",ita:"it",por:"pt"};
export function locale(value:string){
 const s=fold(value);
 return codes[s]??Object.keys(locales).find(k=>k===s||fold(locales[k])===s);
}
type SetData=[string,string,string,[number,string,string][]];
type Edition={id:string;dex:number;lang:string;code:string;set:string;number:string;name:string};
let globalIndex:Map<number,Edition[]>|undefined;
export function editions(id:number){
 if(!globalIndex){
  const map=new Map<number,Edition[]>();
  const data:SetData[]=JSON.parse(strFromU8(gunzipSync(Uint8Array.from(atob(globalCards),c=>c.charCodeAt(0)))));
  for(const [lang,code,set,rows] of data)for(const [dex,number,name] of rows){
   const list=map.get(dex)??[];
   list.push({id:[lang,code,number,name].join("|"),dex,lang,code,set,number,name});
   map.set(dex,list);
  }
  globalIndex=map;
 }
 return globalIndex.get(id)??[];
}
const num=(s:string)=>fold(s.split("/")[0]).replace(/^0+(?=\d)/,"");
export function internationalOwned(id:number,rows:Card[]){
 const have=new Set<string>();
 for(const row of rows){
  if(row.dex!==id||gameKey(row.game)!=="pokemon"||!row.set||!row.number||row.qty<=0)continue;
  const language=locale(row.language),set=fold(row.set);
  const matches=editions(id).filter(e=>e.lang===language&&(fold(e.code)===set||fold(e.set)===set)&&num(e.number)===num(row.number)&&fold(e.name)===fold(row.name));
  if(matches.length===1)have.add(matches[0].id);
 }
 return have;
}
const notes:Record<number,string>={
 1:"Start at the bulb. Lay Bulbasaur, Ivysaur and Venusaur side by side and trace how a closed bud becomes a broad canopy.",
 4:"Find two Charmander prints with very different lighting. In one, look for the tip of the tail. In the other, see if the artist lets the flame light up the scene.",
 7:"A Squirtle’s shell is a shortcut to its whole family. Follow its silhouette through Wartortle to the twin cannons of Blastoise.",
 25:"Before Pichu had a card, Pikachu was already in Base Set. Try building a timeline from those early red cheeks to a modern full-art scene. Watch how the shape of the body changes.",
 52:"Look for the coin on Meowth’s forehead, then compare the Alolan and Galarian forms. A familiar face can tell three very different regional stories.",
 129:"Pair Magikarp with Gyarados. The quiet splash and the towering wave make a two-card story about a very unlikely transformation.",
 133:"One Eevee can be the center of a nine-pocket page. Surround it with its eight evolutions and try arranging them by the generation in which they appeared.",
 143:"Look at the scenery around Snorlax. A path, a tree or a tiny companion can tell you more about its scale than the size of the illustration.",
 151:"Build a pair with Mewtwo. Mew comes after Mewtwo in the National Pokédex even though Mew’s genetic material came first."
};
export function story(id:number){
 const p=dex[id-1], [kind,...values]=facts[id-1];
 const labels=["HP","Attack","Defense","Special Attack","Special Defense","Speed"];
 const high=Math.max(...values);
 const best=labels.filter((_,i)=>values[i]===high).join(" and ");
 const cards=prints.filter(c=>c.ids.includes(id)),first=cards.at(-1),last=cards[0];
 const earlier=first?.artist||"an uncredited artist";
 const narrative=first&&last?[
  "Start in "+first.set+" ("+first.date.slice(0,4)+") with "+earlier+"’s illustration of "+first.name+".",
  first.id===last.id?"This is its only English entry in this snapshot. Look for the same species in another language.":"Jump to "+last.name+" in "+last.set+" ("+last.date.slice(0,4)+"). "+(first.artist&&first.artist===last.artist?"The same artist drew both. Compare the poses.":"Compare the backgrounds and see how the setting changes.")
 ].join(" "):"";
 return {kind,narrative,note:notes[id]||"",fact:p.name+"’s highest base stat"+(best.includes(" and ")?"s are ":" is ")+best+" ("+high+").",values,labels};
}
export type Hunt={title:string;ids:number[]};
export type FieldPrefs=Preferences & {
 pairs?:import("./links").Pair[];
 album?:{name:string;theme:string;order:string[]};
 hunts?:Hunt[];
 passport?:string[];
};
export function arranged(ids:string[],order:string[]){
 const allowed=new Set(ids);
 return [...new Set([...order.filter(k=>allowed.has(k)),...ids])];
}
export function move(ids:string[],start:number,end:number){
 const next=[...ids];
 if(start<0||start>=ids.length||end<0||end>=ids.length)return next;
 next.splice(end,0,...next.splice(start,1));return next;
}
export function customHunt(title:string,ids:number[]){
 const unique=[...new Set(ids)].filter(i=>Number.isInteger(i)&&i>=1&&i<=dex.length);
 if(!title.trim()||!unique.length||unique.length>151)throw Error("Name the hunt and choose 1–151 species.");
 return {title:title.trim().slice(0,60),ids:unique};
}
