import { gunzipSync, strFromU8 } from "fflate";
import { fold, gameKey, type Card } from "../imports/hub";
import { species } from "../imports/species";
import { packed } from "./snapshot";

type Profile = [string,number,string,number,number,string[],string[],number,number];
type Row = [string,string,string,number[],string,string,string];
type Expansion = [string,string,string,string,Row[]];
const [profiles, expansions]: [Profile[], Expansion[]] = JSON.parse(
  strFromU8(gunzipSync(Uint8Array.from(atob(packed), x => x.charCodeAt(0))))
);
export const dex = profiles.map(([name,generation,region,parent,family,types,abilities,height,weight],i) => ({
  id:i+1, name,generation,region,parent,family,types,abilities,height:height/10,weight:weight/10,
  search:[name,...species[i]].map(fold)
}));
export const label = (n:number) => "#"+String(n).padStart(4,"0");
export const prints = expansions.flatMap(([setId,set,code,date,rows]) =>
  rows.map(([number,name,artist,ids,rarity,id,image]) => ({
    id,url:image.startsWith("p:")?"https://images.pokemontcg.io/"+image.slice(2):image.startsWith("s:")?"https://images.scrydex.com/pokemon/"+image.slice(2):"",setId,set,code,date,number,name,artist,ids,rarity
  })));
export type Print = typeof prints[number];
export type Preferences = {artists:string[]; stars:number[]; wants:string[]; target:number};
export const defaults:Preferences={artists:[],stars:[],wants:[],target:25};
const sets = new Map<string,Set<string>>();
for (const [setId,set,code] of expansions) {
  for (const alias of [setId,set,code,setId==="base1"?"Base Set":""]) {
    if(!alias)continue;
    const k=fold(alias);
    if(!sets.has(k))sets.set(k,new Set());
    sets.get(k)!.add(setId);
  }
}
const normalizeNumber=(s:string)=>fold(s.split("/")[0]).replace(/^0+(?=\d)/,"");
const signature=(setId:string,num:string)=>setId+"|"+normalizeNumber(num);
const index=new Map<string,Print[]>();
for(const p of prints){
 const k=signature(p.setId,p.number);
 const rows=index.get(k)??[];
 rows.push(p);index.set(k,rows);
}
const languages:Record<string,string>={en:"english",eng:"english",ja:"japanese",jp:"japanese",jpn:"japanese",de:"german",fr:"french",es:"spanish",it:"italian",ko:"korean",pt:"portuguese",zh:"chinese"};
export function collection(input:Card[]){
 const speciesOwned=new Set<number>(),owned=new Set<string>(),langs=new Set<string>();
 const artists=new Map<string,number>(),byDex=new Map<number,Card[]>();
 let unresolved=0;
 for(const c of input){
   if(gameKey(c.game)!=="pokemon"||!c.dex||!dex[c.dex-1]||c.qty<1)continue;
   speciesOwned.add(c.dex);
   const rows=byDex.get(c.dex)??[];
   rows.push(c);byDex.set(c.dex,rows);
   const lang=languages[fold(c.language)]??fold(c.language);
   if(lang&&lang!=="unknown")langs.add(lang);
   const candidates=sets.get(fold(c.set));
   const matches=candidates?.size===1?index.get(signature([...candidates][0],c.number))?.filter(p=>p.ids.includes(c.dex)&&fold(p.name)===fold(c.name)):undefined;
   const p=matches?.length===1?matches[0]:undefined;
   if(lang!=="english"||!p||!p.ids.includes(c.dex)||fold(p.name)!==fold(c.name)){unresolved++;continue}
   if(owned.has(p.id))continue;
   owned.add(p.id);
   if(p.artist)artists.set(p.artist,(artists.get(p.artist)??0)+1);
 }
 const lines=new Map<number,number[]>();
 for(const p of dex){
   const line=lines.get(p.family)??[];
   line.push(p.id);lines.set(p.family,line);
 }
 const complete=[...lines.values()].filter(ids=>ids.length>1&&ids.every(n=>speciesOwned.has(n))).length;
 return {speciesOwned,owned,langs,artists,byDex,unresolved,complete};
}
export function goals(state:ReturnType<typeof collection>,prefs:Preferences){
 const have=(p:Print)=>state.owned.has(p.id);
 return [
   {title:"Kanto explorer",count:[...state.speciesOwned].filter(id=>id<=151).length,target:151},
   {title:"Pikachu collector",count:prints.filter(p=>p.ids.includes(25)&&have(p)).length,target:25},
   {title:"World traveler",count:state.langs.size,target:5},
   {title:"Artist spotlight",count:Math.max(0,...state.artists.values()),target:20},
   {title:"Evolution families",count:state.complete,target:10},
   {title:"My species goal",count:state.speciesOwned.size,target:prefs.target}
 ];
}
export const artists=[...new Set(prints.map(p=>p.artist).filter(Boolean))].sort();
export const setCount=expansions.length;
