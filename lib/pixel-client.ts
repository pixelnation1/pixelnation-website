import {signalOff,optOutKey} from "./repair-visit";
import {parseFlow,routeCategory} from "./pixel-flow";
const key="pn-pixel-visit";
function active(){
 if(signalOff()||localStorage.getItem(optOutKey)==="1"){sessionStorage.removeItem(key);return}
 const raw=sessionStorage.getItem(key)||"";
 const [category,flow,time]=raw.split(":");
 const age=Date.now()-Number(time);
 if(age>=0&&age<1800000)return parseFlow(category+":"+flow);
}
export function trackLink(){
 try{
  const current=active();
  if(signalOff()||localStorage.getItem(optOutKey)==="1")return;
  const category=new URLSearchParams(location.search).get("via")==="pixel"&&location.pathname==="/mail-in-repair"&&location.hash==="#track-mail-in"?"status":routeCategory(location.pathname,new URLSearchParams(location.search).get("via"));
  if(!category||current?.category===category)return;
  const tag=category+":"+crypto.randomUUID();
  sessionStorage.setItem(key,tag+":"+Date.now());
  void fetch("/api/pixel-visit",{method:"POST",headers:{"Content-Type":"text/plain"},referrerPolicy:"origin",credentials:"omit",body:tag,keepalive:true}).catch(()=>{});
 }catch{/* Measurement never blocks a form. */}
}
export function pixelHeader():Record<string,string>{
 try{
  const v=active();
  if(v&&routeCategory(location.pathname,"pixel")===v.category)return {"x-pixel-flow":v.category+":"+v.flow};
 }catch{}
 return {};
}
