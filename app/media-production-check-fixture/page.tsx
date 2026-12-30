import { notFound } from "next/navigation";
import { MediaDashboard } from "@/components/media/MediaDashboard";
import { makeEmpty,emptyProduction,validateMediaItem } from "@/lib/media/model";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false},title:"Synthetic production QA"};
export default function Fixture(){
 if(process.env.VERCEL_ENV!=="preview")notFound();
 const item={...makeEmpty("2027-01-15","588f619a-032a-44dd-8d2c-b1d1d555c330"),title:"Synthetic repair concept"};
 const approved=validateMediaItem({...makeEmpty("2027-01-17","ef7e2f8d-40df-4b86-8ca8-3544d3c8889f"),title:"Synthetic approved concept",stage:"ready",asset:"test-master.mp4",rights:"Original synthetic test",consent:true,factCheck:true,production:{...emptyProduction(),batch:"QA batch",hook:"Original hook",script:"Show original evidence",shots:"Original footage",cta:"Visit PixelNation",captions:{youtube:"Synthetic approved caption",facebook:"",tiktok:"",googlebusiness:""},done:{capture:true,edit:true,captions:true,export:true}}},undefined,"2026-12-30T12:00:00Z");
 return <MediaDashboard initial={{revision:1,updatedAt:"2026-12-30T12:00:00Z",items:[item,approved],buffer:{asOf:"2026-12-30T12:00:00Z",posts:[{id:"synthetic-buffer",date:"2027-01-16",time:"08:00",channel:"youtube",title:"Synthetic Buffer post",format:"video",status:"scheduled"}],channels:[{channel:"youtube",name:"Test channel",connected:true}]},repair:{asOf:"2026-12-30T12:00:00Z",since:"2026-12-01",through:"2026-12-30",sources:[{key:"YouTube Shorts",visits:1,requests:0,tickets:0,paid:0,cents:0}]}}}/>;
}