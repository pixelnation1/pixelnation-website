import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { StorefrontPreview } from "@/components/retail/StorefrontPreview";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"TCG storefront design preview",robots:{index:false,follow:false}};
export default function ShopPreview(){
 if(process.env.VERCEL_ENV!=="preview" && process.env.NODE_ENV!=="development") notFound();
 return <StorefrontPreview/>;
}
