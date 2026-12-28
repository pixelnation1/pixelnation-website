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
