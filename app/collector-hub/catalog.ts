import {gunzipSync,strFromU8} from "fflate";
import {prints,dex as species} from "@/lib/discovery";
import {editions,locales,locale} from "@/lib/discovery/field";
import {fold,gameKey,dex,type Card} from "@/lib/imports/hub";
import {starter} from "./starter";

export const languages:Record<string,string>={en:"English",...locales};
export type Slot={name:string;number:string;image:string;dex:number};
export type Edition={lang:string;code:string;name:string;aliases:string[];slots:Slot[]};
export type Target={edition:string;count:number};
type Source=[string,string,string,[string,string,string][]];
const seeds:Source[]=JSON.parse(strFromU8(gunzipSync(Uint8Array.from(atob(starter),c=>c.charCodeAt(0)))));
export const editionKey=(lang:string,code:string)=>lang+"/"+code;
const cache=new Map<string,Edition[]>();
export function catalog(lang:string){
 const prior=cache.get(lang);
 if(prior)return prior;
 const groups=new Map<string,Edition>();
 function group(code:string,name:string,alias=""){
  if(!groups.has(code))groups.set(code,{lang,name,code,aliases:[name,code,alias].filter(Boolean).map(fold),slots:[]});
  return groups.get(code)!;
 }
 if(lang==="en"){
  for(const p of prints)group(p.setId,p.set,p.code).slots.push({name:p.name,number:p.number,image:p.url,dex:p.ids[0]||0});
 }else{
  for(const d of species)for(const p of editions(d.id))if(p.lang===lang)group(p.code,p.set).slots.push({name:p.name,number:p.number,image:"",dex:d.id});
 }
 for(const [language,code,name,rows] of seeds){
  if(language!==lang)continue;
  const entry=group(code,name);
  entry.aliases.push(fold(name));
  entry.slots=rows.map(([number,title,url])=>({name:title,number,image:url?url+"/low.webp":"",dex:dex(title,"Pokemon")}));
 }
 const result=[...groups.values()].sort((a,b)=>a.name.localeCompare(b.name));
 const order=new Intl.Collator("en",{numeric:true});
 for(const g of result)g.slots.sort((a,b)=>order.compare(a.number,b.number));
 cache.set(lang,result);return result;
}
export function resolve(id:string){
 const [lang,code]=id.split("/");
 return Object.hasOwn(languages,lang)?catalog(lang).find(e=>e.code===code):undefined;
}
const identity=(name:string,num:string)=>fold(name)+"|"+fold(num.split("/")[0]).replace(/^0+(?=\d)/,"");
export function owned(cards:Card[],edition:Edition){
 const keys=new Set<string>();
 for(const c of cards){
  if(c.qty<1||gameKey(c.game)!=="pokemon"||!edition.aliases.includes(fold(c.set)))continue;
  const language=/^(en|english|eng)$/.test(fold(c.language))?"en":locale(c.language);
  if(language===edition.lang)keys.add(identity(c.name,c.number));
 }
 return new Set(edition.slots.filter(p=>keys.has(identity(p.name,p.number))));
}
export function asCard(e:Edition,p:Slot):Card{
 return {name:p.name,game:"Pokemon",set:e.name,number:p.number,dex:p.dex,language:languages[e.lang],binder:"Main",qty:1,trade:false,price:"",finish:"",condition:"",productId:"",rarity:""};
}
