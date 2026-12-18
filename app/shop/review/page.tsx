import {notFound} from "next/navigation";
import type {Metadata} from "next";
import {DeviceReview} from "@/components/retail/DeviceReview";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Desktop and mobile storefront review",robots:{index:false,follow:false}};
export default function ReviewPage(){
 if(process.env.VERCEL_ENV!=="preview"&&process.env.NODE_ENV!=="development")notFound();
 return <DeviceReview/>;
}
