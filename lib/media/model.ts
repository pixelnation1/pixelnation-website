export const SERIES = [
 ["US","Ultimate Showdown"],["RF","Repair Files"],["DM","Daily Mana Drop"],["CH","Card Hunters"],["PL","Inside the Print Lab"],["RW","PixelNation Rewind"],["AC","PixelNation Academy"],["MW","PixelNation Most Wanted"],["IP","Inside PixelNation"],["PF","Road to PixelFest"],
] as const;
export const CHANNELS = ["youtube","tiktok","facebook","googlebusiness"] as const;
export const STAGES = ["idea","script","captured","edited","review","ready","blocked"] as const;
export type Channel = typeof CHANNELS[number];
export type Stage = typeof STAGES[number];
export type MediaItem = {
 id:string; date:string; time:string; channel:Channel; series:string; title:string; stage:Stage;
 kind:"short"|"long"|"post"|"adaptation"; notes:string; asset:string; rights:string;
 consent:boolean; factCheck:boolean; approvedAt:string|null; masterRef:string;
 views:number|null; retention:number|null; likes:number|null; metricsAt:string|null;
};
export type BufferPost = {id:string; date:string; time:string; channel:Channel; title:string; status:string; format:string};
export type BufferSnapshot = { asOf?:string; posts?:BufferPost[]; channels?:{channel:Channel; name:string; connected:boolean}[] };
export type RepairSnapshot = {asOf?:string; since?:string; through?:string; sources?:{key:string; visits:number; requests:number; tickets:number; paid:number; cents:number}[]};
export type Workspace = {revision:number; items:MediaItem[]; buffer:BufferSnapshot; repair:RepairSnapshot; updatedAt:string};
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function validDate(v:unknown):v is string {
 if(typeof v!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
 const d=new Date(v+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v;
}
export function validTime(v:unknown):v is string {return typeof v==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);}
export function makeEmpty(date:string, id:string):MediaItem {return {id,date,time:"12:00",channel:"youtube",series:"RF",title:"",stage:"idea",kind:"short",notes:"",asset:"",rights:"",consent:false,factCheck:false,approvedAt:null,masterRef:"",views:null,retention:null,likes:null,metricsAt:null};}
function limited(value:unknown,len:number,label:string,required=false):string {if(typeof value!=="string"||value.length>len||(required&&!value.trim()))throw Error("Invalid "+label+".");return value.trim();}
function numeric(value:unknown, max:number, whole=true):number|null {if(value===null||value===undefined||value==="")return null;if(typeof value!=="number"||!Number.isFinite(value)||value<0||value>max||(whole&&!Number.isInteger(value)))throw Error("Invalid metric.");return value;}
export function validateMediaItem(value:unknown, previous?:MediaItem, now=new Date().toISOString()):MediaItem {
 if(!value||typeof value!=="object"||Array.isArray(value))throw Error("Invalid item.");
 const v=value as MediaItem;
 if(!uuid.test(v.id)||!validDate(v.date)||!validTime(v.time)||!CHANNELS.includes(v.channel)||!STAGES.includes(v.stage)||!SERIES.some(s=>s[0]===v.series)&&v.series!=="UN"||!["short","long","post","adaptation"].includes(v.kind))throw Error("Invalid schedule or series.");
 const item:MediaItem={id:v.id,date:v.date,time:v.time,channel:v.channel,series:v.series,title:limited(v.title,200,"title",true),stage:v.stage,kind:v.kind,notes:limited(v.notes,3000,"notes"),asset:limited(v.asset,500,"asset reference"),rights:limited(v.rights,2000,"rights evidence"),consent:v.consent===true,factCheck:v.factCheck===true,approvedAt:null,masterRef:limited(v.masterRef,160,"master reference"),views:numeric(v.views,1e10),retention:numeric(v.retention,1000,false),likes:numeric(v.likes,1e10),metricsAt:null};
 if(item.stage==="ready"){
  if(!item.rights||!item.asset||!item.consent||!item.factCheck)throw Error("Ready requires an asset reference, rights evidence, privacy/consent and fact-check confirmation.");
  const changed=!previous||["title","date","time","channel","series","kind","notes","asset","rights","consent","factCheck","masterRef"].some(k=>previous[k as keyof MediaItem]!==item[k as keyof MediaItem]);
  // Any substantive edit to a previously approved concept invalidates its approval.
  if(previous?.stage==="ready"&&changed)throw Error("Move an approved item back to review before changing content.");
  item.approvedAt=previous?.stage==="ready"?previous.approvedAt:now;
 }
 if(item.views!==null||item.retention!==null||item.likes!==null) {
  const metricsChanged=!previous||["views","retention","likes"].some(k=>previous[k as keyof MediaItem]!==item[k as keyof MediaItem]);
  item.metricsAt=metricsChanged?now:previous?.metricsAt??now;
 }
 return item;
}
export function scheduleConflict(item:MediaItem,items:MediaItem[],posts:BufferPost[]):boolean {
 return items.some(x=>x.id!==item.id&&x.date===item.date&&x.time===item.time&&x.channel===item.channel&&x.stage!=="blocked")||posts.some(x=>x.date===item.date&&x.time===item.time&&x.channel===item.channel&&["scheduled","sending","sent","needs_approval"].includes(x.status));
}
export function campaignLink(item:MediaItem,path:"/start-repair"|"/mail-in-repair"|"/3d-printing"|"/tcg"|"/training-courses"="/start-repair"){
 const mapping={youtube:item.kind==="long"?"youtube":"youtube_shorts",tiktok:"tiktok",facebook:"facebook",googlebusiness:"google_business_profile"};
 const url=new URL(path,"https://www.pixelnation.co");
 url.searchParams.set("utm_source",mapping[item.channel]);url.searchParams.set("utm_medium","social");
 url.searchParams.set("utm_campaign","media-"+item.series.toLowerCase()+"-"+item.date.slice(0,7));
 return url.toString();
}
