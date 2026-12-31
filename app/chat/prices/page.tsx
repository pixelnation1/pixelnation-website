import {PriceFinder} from "@/components/home/PriceFinder";
import {devices} from "@/lib/price-match";
import {SITE} from "@/lib/site";
export const metadata={title:"Current repair estimates",robots:{index:false}};
export default async function Prices({searchParams}:{searchParams:Promise<{model?:string}>}){
 const query=await searchParams;
 const model=devices.find(d=>d.model.toLowerCase().replaceAll(" ","-")===query.model)?.model;

 return <section className="mx-auto max-w-4xl px-5 py-10">
 <h1 className="mb-7 text-3xl font-bold">PixelNation repair estimates</h1>
 <PriceFinder pixel initial={model}/>
 <p className="mt-6 text-sm text-muted">Select the exact model and repair. Parts and final cost are confirmed before work starts. For unlisted repairs, call <a className="underline" href={SITE.phoneHref}>{SITE.phone}</a>.</p>
 </section>
}
