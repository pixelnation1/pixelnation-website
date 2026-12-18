import {notFound} from "next/navigation";
import {InventoryManager} from "@/components/retail/InventoryManager";
import {searchCatalog} from "@/lib/retail/catalog-client";
import type {Metadata} from "next";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Private retail inventory preview",robots:{index:false,follow:false}};
export default async function RetailInventoryPreview(){
 if(process.env.VERCEL_ENV!=="preview"&&process.env.NODE_ENV!=="development")notFound();
 const catalog=await searchCatalog("Sol Ring");
 return <InventoryManager catalogAvailable={catalog.ok}/>;
}
