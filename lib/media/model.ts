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
 production?:ProductionKit;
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
 if(v.production!==undefined||previous?.production!==undefined)item.production=validateProduction(v.production??previous?.production);
 if(item.stage==="ready"){
  if(!hasRightsEvidence(item.rights)||!item.asset||!item.consent||!item.factCheck)throw Error("Ready requires an asset reference, rights evidence, privacy/consent and fact-check confirmation.");
  if(item.production&&productionMissing(item).length)throw Error("Production review incomplete: "+productionMissing(item).join(", ")+".");
  const changed=!previous||["title","date","time","channel","series","kind","notes","asset","rights","consent","factCheck","masterRef"].some(k=>previous[k as keyof MediaItem]!==item[k as keyof MediaItem])||JSON.stringify(previous?.production??null)!==JSON.stringify(item.production??null);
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

export const PRODUCTION_CHECKS = [
 ["capture","Source footage and factual evidence captured"],
 ["edit","Clean master edited, no platform watermark"],
 ["captions","Captions and audio checked on mobile and desktop"],
 ["export","Final export checked for destination and safe margins"],
] as const;
export type ProductionCheck=typeof PRODUCTION_CHECKS[number][0];
export const SHOOT_MODES=["faceless","voiceover","on-camera","photo"] as const;
export type ProductionKit={
 version:1; mode:typeof SHOOT_MODES[number]; batch:string; hook:string; script:string; shots:string;
 cta:string; rawRef:string; thumbnailRef:string; captionsRef:string;
 captions:Record<Channel,string>; done:Record<ProductionCheck,boolean>;
};
export function emptyProduction():ProductionKit{return {version:1,mode:"faceless",batch:"",hook:"",script:"",shots:"",cta:"",rawRef:"",thumbnailRef:"",captionsRef:"",captions:{youtube:"",tiktok:"",facebook:"",googlebusiness:""},done:{capture:false,edit:false,captions:false,export:false}};}
export function validateProduction(value:unknown):ProductionKit{
 if(!value||typeof value!=="object"||Array.isArray(value))throw Error("Invalid production kit.");
 const v=value as ProductionKit;
 if(v.version!==1||!SHOOT_MODES.includes(v.mode)||!v.captions||!v.done)throw Error("Invalid production kit version or format.");
 return {version:1,mode:v.mode,batch:limited(v.batch,80,"batch"),hook:limited(v.hook,280,"hook"),script:limited(v.script,4000,"script"),shots:limited(v.shots,2500,"shot list"),cta:limited(v.cta,250,"CTA"),rawRef:limited(v.rawRef,300,"source reference"),thumbnailRef:limited(v.thumbnailRef,300,"thumbnail reference"),captionsRef:limited(v.captionsRef,300,"captions reference"),captions:{youtube:limited(v.captions.youtube,1500,"YouTube copy"),tiktok:limited(v.captions.tiktok,1500,"TikTok copy"),facebook:limited(v.captions.facebook,1500,"Facebook copy"),googlebusiness:limited(v.captions.googlebusiness,1500,"Google Business copy")},done:{capture:v.done.capture===true,edit:v.done.edit===true,captions:v.done.captions===true,export:v.done.export===true}};
}
export const SERIES_PRODUCTION:Record<string,{hook:string;beats:string;shots:string;cta:string;rights:string;minutes:number}>={
 US:{hook:"Which argument actually decides this matchup?",beats:"Set the hypothetical rules. Compare [two verified attributes]. Explain [our opinion and limitation].",shots:"Original whiteboard or tabletop graphics; two original evidence cards; final vote card.",cta:"Vote for your pick.",rights:"Original visuals/commentary only; no copied characters, music, scenes or game assets.",minutes:10},
 RF:{hook:"The obvious symptom may not tell the whole story.",beats:"Show [observed symptom]. Describe [safe test and actual finding]. Explain [tested result or unresolved issue].",shots:"Cleared bench; hands and board close-up; test evidence; clean result shot. Hide serials and customer screens.",cta:"Start a repair request at PixelNation.",rights:"Written case consent or staged demo; redact all identifiers; no guaranteed outcome.",minutes:15},
 DM:{hook:"Here's what makes this card worth a closer look.",beats:"Identify [exact card, printing and condition]. Explain [verified collecting or gameplay detail]. Invite [confirmed show or discussion].",shots:"Own card close-up; hands turning card; condition detail; original text overlay.",cta:"Tell us what card to hunt next.",rights:"Use owned or authorized footage; verify printing and show schedule; no unsupported value claims.",minutes:8},
 CH:{hook:"What would you look for in this collection?",beats:"Introduce [cleared collection]. Show [sorting method]. Reveal [verified find and lesson].",shots:"Overhead sorting; selected owned cards; close-up of condition; no seller details.",cta:"Bring your collection in for evaluation.",rights:"Seller privacy, actual inventory/condition; confirm any stated offer.",minutes:12},
 PL:{hook:"Can this print solve a real problem?",beats:"Explain [actual use]. Show [material and print progress]. Test [fit or function and limits].",shots:"Own design or licensed model; printer time lapse; reveal; hands-on fit test.",cta:"Request a custom print from PixelNation.",rights:"Commercial model license; verified material/fit; no copied visual assets.",minutes:12},
 RW:{hook:"What do you remember about this era of gaming?",beats:"Introduce [verified retro fact or memory]. Show [own hardware or authorized material]. Reveal [answer or personal take].",shots:"Own hardware close-up; original written clue; original answer card; no gameplay soundtrack.",cta:"Tell us your first console.",rights:"Original commentary; no unlicensed gameplay, cutscenes or music.",minutes:8},
 AC:{hook:"One small technique can make a big difference.",beats:"Identify [safe skill]. Demonstrate [practice board method]. Explain [common mistake and safe takeaway].",shots:"Practice board; tool close-up; hands-only demo; safety note.",cta:"Explore verified PixelNation classes.",rights:"Safe teaching only; verify prerequisites, price and dates; no customer data.",minutes:15},
 MW:{hook:"Collectors, we're on the hunt.",beats:"Identify [exact wanted item]. Explain [verified demand]. State [approved offer terms or ask to contact us].",shots:"Owned example or original written request card; clear printing; contact CTA.",cta:"Message us to confirm what we are buying.",rights:"Confirm offer caps, availability, terms and buying approval; no private request handles.",minutes:8},
 IP:{hook:"Here's what we're working on behind the scenes.",beats:"Show [actual improvement]. Explain [why it matters]. Ask [specific viewer question].",shots:"Cleared shop area; hands-only progress; actual finished detail; avoid security/back-office screens.",cta:"Tell us what you'd like to see next.",rights:"Staff consent; confirm hours/event details; protect customers and security.",minutes:10},
 PF:{hook:"What goes into building a great community event?",beats:"Share [confirmed milestone or clearly labeled proposal]. Explain [verified context]. Direct viewers to [official update].",shots:"Original venue/planning visuals with permission; cleared public detail; simple text card.",cta:"Follow the official Midwest PixelFest updates.",rights:"No unconfirmed guest/vendor announcements or private negotiations.",minutes:10}
};
const GENERIC_PRODUCTION={hook:"Here's what we're exploring today.",beats:"Explain [verified context]. Show [original evidence]. End with [useful takeaway].",shots:"Original evidence; process detail; takeaway.",cta:"Follow PixelNation for more.",rights:"Check consent, provenance, facts and any offers.",minutes:10};
export function seriesTemplate(code:string){return SERIES_PRODUCTION[code]??GENERIC_PRODUCTION;}
export const PLATFORM_NOTES:Record<Channel,string>={
 youtube:"Shorts: clean 9:16, searchable specific title and readable captions. Long-form: 16:9, original evidence, chapters and distinct title.",
 tiktok:"9:16, fast original hook, concise caption; no reused platform watermark.",
 facebook:"Add local/community context and one accurate next action; adapt crop to placement.",
 googlebusiness:"Use a useful local update, verified shop facts and a suitable original photo; check current native format support."
};
export function draftProduction(item:MediaItem):ProductionKit{
 const t=seriesTemplate(item.series);const p=emptyProduction();
 p.mode=item.kind==="post"?"photo":"faceless";p.hook=t.hook;p.script=item.kind==="long"?`Cold open: ${t.hook}
Context and evidence: ${t.beats}
Explain [limitations and next action].`:`0–3s: ${t.hook}
3–20s: ${t.beats}
Payoff: ${t.cta}`;
 p.shots=t.shots;p.cta=t.cta;
 for(const c of CHANNELS)p.captions[c]=c==="youtube"?item.title+" — [verified takeaway]. "+t.cta:c==="tiktok"?t.hook+" [verified takeaway]. "+t.cta:c==="facebook"?"From PixelNation: "+item.title+". [verified local context]. "+t.cta:"PixelNation update: [verified local fact]. "+t.cta;
 return p;
}
export function productionMissing(item:MediaItem):string[]{
 const p=item.production;if(!p)return ["production kit"];
 const missing:string[]=[];
 for(const [label,value] of [["hook",p.hook],["script",p.script],["shot list",p.shots],["CTA",p.cta],["channel copy",p.captions[item.channel]]])if(!value.trim()||(value.includes("[")&&value.includes("]")))missing.push(label+" (complete draft)");
 for(const [key,label] of PRODUCTION_CHECKS)if(!p.done[key])missing.push(label);
 return missing;
}
export function handoffBlockers(item:MediaItem,w:Workspace):string[]{
 const problems=productionMissing(item);if(item.stage!=="ready"||!item.approvedAt)problems.push("owner approval");
 if(!item.asset||!hasRightsEvidence(item.rights)||!item.consent||!item.factCheck)problems.push("asset, rights, consent and facts");
 if(scheduleConflict(item,w.items,w.buffer.posts??[]))problems.push("schedule conflict");
 if(!(w.buffer.channels??[]).some(c=>c.channel===item.channel&&c.connected))problems.push("channel connection not confirmed in import");
 return problems;
}
export function batchGroups(items:MediaItem[]){
 const groups=new Map<string,MediaItem[]>();for(const i of items){const key=i.production?.batch.trim()||"Unbatched";groups.set(key,[...(groups.get(key)??[]),i]);}
 return [...groups].map(([name,items])=>({name,items,minutes:items.reduce((n,i)=>n+seriesTemplate(i.series).minutes,0),captured:items.filter(i=>i.production?.done.capture).length,edited:items.filter(i=>i.production?.done.edit).length,ready:items.filter(i=>i.stage==="ready").length}));
}
export function masterFilename(item:MediaItem){const slug=item.title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,55)||"concept";return item.date.replaceAll("-","")+"_"+item.series.toLowerCase()+"_"+item.id.slice(0,8)+"_"+slug+"_v01"+(item.kind==="post"?".jpg":".mp4");}
export function jarvisBrief(item:MediaItem){const t=seriesTemplate(item.series);const p=item.production??draftProduction(item);return ["PixelNation editorial draft — human approval required. Do not publish, schedule, claim facts or transmit data.","Series: "+(SERIES.find(s=>s[0]===item.series)?.[1]??"Unassigned"),"Topic: "+item.title,"Destination: "+item.channel+" / "+item.kind,"Production mode: "+p.mode,"Create an original hook, script, shot list, caption and one CTA using this structure: "+t.beats,"Rights: "+t.rights,"Platform guidance: "+PLATFORM_NOTES[item.channel],"Keep unknowns as [verify]; never invent pricing, results, availability, dates or endorsements. No customer identifiers, private records or protected music. Return drafts only."].join("\n");}

export function hasRightsEvidence(value:string){
 return !!value.trim()&&!/^(test(ing)?|placeholder|tbd|todo|n\/a)[.! ]*$/i.test(value.trim());
}

export function conceptWithDraft(item:MediaItem,kit:ProductionKit,asset:string):MediaItem {
 const changed=JSON.stringify(kit)!==JSON.stringify(item.production??emptyProduction())||asset!==item.asset;
 if(!changed)return item;
 return {...item,production:kit,asset,approvedAt:null,consent:false,factCheck:false,
   stage:item.stage==="ready"?"review":item.stage};
}

export function verifyProductionSave(item:MediaItem,workspace:Workspace,revision:number){
 const saved=workspace.items.find(i=>i.id===item.id);
 if(!saved||workspace.revision!==revision+1)throw Error("Save could not be confirmed. Keep this draft open.");
 if(item.production&&(!saved.production||JSON.stringify(validateProduction(saved.production))!==JSON.stringify(validateProduction(item.production))||saved.asset!==item.asset.trim())){
  throw Error("Production fields were not confirmed. Keep this draft open and check the workspace.");
 }
}
