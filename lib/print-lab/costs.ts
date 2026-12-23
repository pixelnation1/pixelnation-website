export type Spool = {
  id:string; label:string; grams:number; kg_cents:number; low_grams:number;
};
export type Movement = {id:string;spool_id:string;job_id:string|null;grams:number;reason:string;created_at:string};
export type Stock = {spools:Spool[];moves:Movement[]};
export const demoStock:Stock={spools:[
  {id:"00000000-0000-4000-8000-000000000001",label:"Forest green · PLA+",grams:650,kg_cents:2000,low_grams:150},
  {id:"00000000-0000-4000-8000-000000000002",label:"Gold · PLA",grams:95,kg_cents:2400,low_grams:150}
],moves:[]};
export const costFields=[
  ["grams","Filament incl. purge (g)",1000000],
  ["kg","Filament ($/kg)",10000],
  ["hours","Machine hours",10000],
  ["machine","Machine rate ($/hr)",10000],
  ["minutes","Labor minutes",100000],
  ["labor","Labor rate ($/hr)",10000],
  ["other","Other costs ($)",999999],
  ["margin","Target margin (%)",95],
] as const;
export type CostInputs=Record<typeof costFields[number][0],number>;
export const example:CostInputs={grams:120,kg:20,hours:3,machine:2,minutes:15,labor:20,other:2,margin:49};
export function parseCosts(value:unknown):CostInputs|null {
  if (value==null) return null;
  if (typeof value!=="object"||Array.isArray(value)) throw new Error("Check the cost inputs.");
  const input=value as CostInputs;
  const result={} as CostInputs;
  for (const [key,,max] of costFields) {
    if(!Number.isFinite(input[key])||input[key]<0||input[key]>max)throw new Error("Check the cost inputs.");
    result[key]=input[key];
  }
  return result;
}
export function estimate(c:CostInputs) {
  const material=Math.round(c.grams*c.kg/10);
  const machine=Math.round(c.hours*c.machine*100);
  const labor=Math.round(c.minutes*c.labor*100/60);
  const total=material+machine+labor+Math.round(c.other*100);
  return {material,machine,labor,total,suggested:Math.ceil(total*100/(100-c.margin))};
}
export const reasons=["Job usage","Waste","Restock","Correction +","Correction −"] as const;
export function movementDelta(reason:string,grams:number) {
  if (!Number.isInteger(grams)||grams<1||grams>100000||!reasons.some(r=>r===reason)) throw new Error("Choose an action and whole grams.");
  return reason==="Restock"||reason==="Correction +"?grams:-grams;
}
