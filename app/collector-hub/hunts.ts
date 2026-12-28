import {fold,gameKey,type Card} from "@/lib/imports/hub";
import {prints} from "@/lib/discovery";
import type {FieldPrefs} from "@/lib/discovery/field";
import {resolve,owned,asCard,type Target} from "./catalog";
import {describe,face,matches,type Board,type Face} from "./data";

export type LibraryHunt={savedHunts?:SavedHunt[];cards:Card[];guide?:FieldPrefs;goal?:Target;seenMatches?:string[]};
export type Listings=Pick<Board,"stock"|"stockDate"|"posts"|"visible"|"me"|"blocked">;
type TargetCard={card:Face;source:string;price:number|null};
const bucket=(card:Face)=>gameKey(card.game)+"|"+fold(card.name);
function group<T>(items:T[],get:(item:T)=>Face){
 const result=new Map<string,T[]>();
 for(const item of items){
  const key=bucket(get(item));
  if(!result.has(key))result.set(key,[]);
  result.get(key)!.push(item);
 }
 return result;
}
export function buildHunt(lib:LibraryHunt,b:Listings){
 const targets:TargetCard[]=b.posts.filter(p=>p.kind==="want"&&p.handle===b.me).map(p=>({card:p.card,source:"Wishlist",price:p.price}));
 const requested=new Set(lib.guide?.wants??[]);
 const ownedCards=group(lib.cards.filter(c=>c.qty>0),c=>c);
 const byWish=group(targets,t=>t.card);
 function add(card:Face,source:string){
  const key=bucket(card);
  if(ownedCards.get(key)?.some(c=>matches(card,c))||byWish.get(key)?.some(t=>matches(t.card,card)))return;
  const target={card,source,price:null};
  targets.push(target);
  if(!byWish.has(key))byWish.set(key,[]);
  byWish.get(key)!.push(target);
 }
 if(requested.size)for(const p of prints)if(requested.has(p.id))add({game:"Pokemon",name:p.name,set:p.set,number:p.number,language:"English",finish:"",condition:""},"PixelDex");
 const edition=lib.goal?resolve(lib.goal.edition):undefined;
 const have=edition?owned(lib.cards,edition):new Set();
 if(edition&&lib.goal&&have.size<lib.goal.count)for(const slot of edition.slots)if(!have.has(slot))add(face(asCard(edition,slot)),"Set goal");
 const stock=group(b.stock.filter(c=>c.qty>0),c=>c);
 const offers=group(b.visible&&!b.blocked?b.posts.filter(p=>p.kind==="offer"&&p.listed&&p.handle!==b.me):[],p=>p.card);
 const seen=new Set(lib.seenMatches);
 const rows=targets.map(t=>{
  const key=bucket(t.card);
  const store=(stock.get(key)||[]).filter(c=>matches(t.card,c)&&(t.price==null||(!!c.price&&Number(c.price)<=t.price)));
  const trades=(offers.get(key)||[]).filter(p=>matches(t.card,p.card));
  const ids=[...store.map(c=>JSON.stringify(["stock",face(c),c.price])),...trades.map(p=>"trade:"+p.id)];
  return {...t,searchText:fold(describe(t.card)),unseen:ids.filter(k=>!seen.has(k)),store,trades,ids,fresh:ids.some(k=>!seen.has(k))};
 }).sort((a,b)=>Number(b.fresh)-Number(a.fresh)||Number(!!b.store.length)+Number(!!b.trades.length)-Number(!!a.store.length)-Number(!!a.trades.length)||a.card.name.localeCompare(b.card.name));
 return {rows,edition,have:have.size};
}

export type SavedHunt={query:string;tab:string;max:number|null};
export function searchKey(s:SavedHunt){
 return JSON.stringify([fold(s.query),s.tab,s.max]);
}
export function searchHunt(rows:ReturnType<typeof buildHunt>["rows"],s:SavedHunt){
 const needle=fold(s.query);
 const result=rows.filter(r=>r.searchText.includes(needle));
 if(s.tab==="In store")return result.flatMap(r=>{
  const store=r.store.filter(c=>s.max===null||(Number(c.price)>0&&Math.round(Number(c.price)*100)<=s.max));
  if(!store.length)return [];
  const fresh=store.some(c=>r.unseen.includes(JSON.stringify(["stock",face(c),c.price])));
  return [{...r,store,fresh}];
 });
 if(s.tab==="For trade")return result.filter(r=>r.trades.length).map(r=>({...r,fresh:r.unseen.some(id=>id.startsWith("trade:"))}));
 return result.filter(r=>s.tab==="New"?r.fresh:s.tab==="Still looking"?!r.ids.length:true);
}
