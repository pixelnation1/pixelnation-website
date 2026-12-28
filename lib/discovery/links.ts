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
