import { notFound } from "next/navigation";
import { MediaDashboard } from "@/components/media/MediaDashboard";
import { makeEmpty } from "@/lib/media/model";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false},title:"Synthetic media QA"};
export default function Fixture(){
 if(process.env.VERCEL_ENV!=="preview")notFound();
 const item={...makeEmpty("2027-01-15","588f619a-032a-44dd-8d2c-b1d1d555c330"),title:"Synthetic repair concept"};
 return <MediaDashboard initial={{revision:1,updatedAt:"2026-12-30T12:00:00Z",items:[item],buffer:{asOf:"2026-12-30T12:00:00Z",posts:[{id:"synthetic-buffer",date:"2027-01-16",time:"08:00",channel:"youtube",title:"Synthetic Buffer post",format:"video",status:"scheduled"}],channels:[{channel:"youtube",name:"Test channel",connected:true}]},repair:{asOf:"2026-12-30T12:00:00Z",since:"2026-12-01",through:"2026-12-30",sources:[{key:"YouTube Shorts",visits:1,requests:0,tickets:0,paid:0,cents:0}]}}}/>;
}