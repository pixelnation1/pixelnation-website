import { parseCosts, type CostInputs } from "./costs";
export const stages = ["Inquiry","Quoted","Approved","Queued","Printing","Ready","Picked up","Cancelled"] as const;
export const printers = ["Kobra X","Printer 2"] as const;
export type Stage = typeof stages[number];
export type Job = {
  offer_deposit?:boolean; deposit_state?:string|null; deposit_cents?:number|null;
  costs?: CostInputs|null; id: string; version: number; source: "website" | "manual"; created_at: string;
  customer: string; email: string; title: string; details: string; quantity: number;
  stage: Stage; printer: string; due: string | null; quote_cents: number | null; notes: string;
};
export const closed = (job: Job) => job.stage === "Picked up" || job.stage === "Cancelled";
export const money = (cents: number | null) => cents === null ? "Unpriced" : new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(cents/100);
export const reference = (id: string) => "PN-" + id.slice(0,8).toUpperCase();
export function blankJob(): Job {
  return {id:"",version:0,source:"manual",created_at:"",customer:"",email:"",title:"",details:"",quantity:1,stage:"Inquiry",printer:"",due:null,quote_cents:null,notes:""};
}
export function parseJob(value: unknown) {
  if (!value || typeof value !== "object") throw new Error("Invalid job.");
  const j = value as Job;
  for (const [key,limit] of [["customer",120],["email",254],["title",160],["details",4000],["notes",2000],["printer",40]] as const) {
    if (typeof j[key] !== "string" || j[key].length > limit) throw new Error("Check the " + key + " field.");
  }
  if (typeof j.id !== "string" || (j.id && !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(j.id)) ||
      !Number.isSafeInteger(j.version) || (j.id ? j.version < 1 : j.version !== 0)) throw new Error("Reload this job before editing.");
  if (!j.customer.trim() || !j.title.trim()) throw new Error("Enter a customer and project.");
  if (j.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(j.email)) throw new Error("Check the email address.");
  if (!stages.includes(j.stage) || (j.printer && !printers.some(p=>p===j.printer))) throw new Error("Check the stage and printer.");
  if (j.stage === "Printing" && !j.printer) throw new Error("Assign a printer before starting.");
  if (!Number.isInteger(j.quantity) || j.quantity < 1 || j.quantity > 9999) throw new Error("Enter a quantity from 1 to 9,999.");
  if (j.quote_cents !== null && (!Number.isSafeInteger(j.quote_cents) || j.quote_cents < 0 || j.quote_cents > 99999999)) throw new Error("Check the quote amount.");
  if (j.due !== null && (typeof j.due !== "string" || !/^\d{4}-\d\d-\d\d$/.test(j.due) || !Number.isFinite(Date.parse(j.due)) || new Date(j.due).toISOString().slice(0,10)!==j.due)) throw new Error("Check the due date.");
  return {costs:parseCosts(j.costs),customer:j.customer.trim(),email:j.email.trim(),title:j.title.trim(),quantity:j.quantity,stage:j.stage,
    printer:j.printer,due:j.due,quote_cents:j.quote_cents,notes:j.notes.trim(),details:j.details.trim()};
}

export function inquiryFields(description: string) {
  // Read only the structured prefix. Freeform notes cannot schedule a job or set the price.
  const prefix = description.match(/^[^\n]+\n(?:Design: ([^\n]+)\n)?Project: ([^\n]+)\nQuantity: ([1-9]\d{0,3})(?:\n|$)/);
  return {title:(prefix?.[1] || prefix?.[2] || "Custom print").slice(0,160),quantity:Number(prefix?.[3] || 1)};
}

