export type Start={species?:number;compare?:number};
export function startGuide(params:Record<string,string|string[]|undefined>):Start{
 function read(value:unknown){
  if(typeof value!=="string"||!/^\d{1,4}$/.test(value))return;
  const id=Number(value);
  if(id>=1&&id<=1025)return id;
 }
 const species=read(params.dex),compare=read(params.compare);
 return {species,compare:species&&compare!==species?compare:undefined};
}
export function publicGuide(species:number,compare?:number){
 const url=new URL("https://www.pixelnation.co/collector-hub");
 url.searchParams.set("dex",String(species));
 if(compare&&compare!==species)url.searchParams.set("compare",String(compare));
 return url.href;
}

export type Pair=[number,number];
export function pairKey([left,right]:Pair){
 return Math.min(left,right)+"-"+Math.max(left,right);
}
export function savedPairs(pairs:Pair[]=[]){
 const seen=new Set<string>();
 return pairs.filter(pair=>{
  if(!Array.isArray(pair)||pair.length!==2||pair[0]===pair[1]||!pair.every(n=>Number.isInteger(n)&&n>0&&n<=1025))return false;
  const key=pairKey(pair);
  if(seen.has(key))return false;
  seen.add(key);return true;
 });
}
export function printProgress(rows:{id:string;ids:number[]}[],species:number,owned:Set<string>,wants:string[]){
 const wanted=new Set(wants);
 let total=0,have=0,marked=0;
 for(const row of rows){
  if(!row.ids.includes(species))continue;
  total++;
  if(owned.has(row.id))have++;
  else if(wanted.has(row.id))marked++;
 }
 return {total,have,missing:total-have,marked};
}

type CatalogPrint=Pick<import("./index").Print,"id"|"ids"|"name"|"set"|"number"|"artist"|"setId">;
const normalize=(s:string)=>s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
export function pairList<T extends CatalogPrint>(catalog:T[],pair:Pair,owned:Set<string>,wants:string[],text:string,set:string,mode:string){
 const wanted=new Set(wants),q=normalize(text);
 const all=catalog.filter(p=>p.ids.includes(pair[0])||p.ids.includes(pair[1]));
 const sets=Array.from(new Map(all.map(p=>[p.setId,p.set]))).sort((a,b)=>a[1].localeCompare(b[1]));
 const scoped=all.filter(p=>(!set||p.setId===set)&&(!q||normalize([p.name,p.set,p.number,p.artist].join(" ")).includes(q)));
 const missing=scoped.filter(p=>!owned.has(p.id));
 const marked=missing.filter(p=>wanted.has(p.id));
 const have=scoped.filter(p=>owned.has(p.id));
 return {sets,rows:mode==="Wanted"?marked:mode==="Owned"?have:mode==="All"?scoped:missing,
 counts:{Missing:missing.length,Wanted:marked.length,Owned:have.length,All:scoped.length}};
}
export function pairCsv(rows:CatalogPrint[]){
 const quote=(v:string)=>'"'+(/^[\s]*[=+@-]/.test(v)?"'":"")+v.replaceAll('"','""')+'"';
 return "\uFEFFName,Set,Number,Artist,Language\r\n"+rows.map(p=>[p.name,p.set,p.number,p.artist,"English"].map(quote).join(",")).join("\r\n");
}

export function pairSets(catalog:CatalogPrint[], pair:Pair, owned:Set<string>, wants:string[]){
 const wanted=new Set(wants);
 const groups=new Map<string,{code:string;name:string;total:number;have:number;missing:number;wanted:number}>();
 for(const print of catalog){
  if(!print.ids.some(id=>pair.includes(id)))continue;
  const group=groups.get(print.setId)??{code:print.setId,name:print.set,total:0,have:0,missing:0,wanted:0};
  group.total++;
  if(owned.has(print.id))group.have++;
  else{
   group.missing++;
   if(wanted.has(print.id))group.wanted++;
  }
  groups.set(group.code,group);
 }
 return Array.from(groups.values()).sort((a,b)=>
  Number(!a.missing)-Number(!b.missing)||a.missing-b.missing||
  b.have-a.have||b.wanted-a.wanted||a.name.localeCompare(b.name)||a.code.localeCompare(b.code));
}
