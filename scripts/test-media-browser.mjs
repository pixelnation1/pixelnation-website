import assert from "node:assert/strict";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { spawn } from "node:child_process";
import { chromium } from "playwright";
const route="app/media-test-local";
const fixture=`import { MediaDashboard } from "@/components/media/MediaDashboard";
import { makeEmpty } from "@/lib/media/model";
export default function Fixture(){
 const item={...makeEmpty("2027-01-15","588f619a-032a-44dd-8d2c-b1d1d555c330"),title:"Synthetic repair concept"};
 return <MediaDashboard initial={{revision:1,updatedAt:"2026-12-30T12:00:00Z",items:[item],buffer:{asOf:"2026-12-30T12:00:00Z",posts:[{id:"synthetic-buffer",date:"2027-01-16",time:"08:00",channel:"youtube",title:"Synthetic Buffer post",format:"video",status:"scheduled"}],channels:[{channel:"youtube",name:"Test channel",connected:true}]},repair:{asOf:"2026-12-30T12:00:00Z",since:"2026-12-01",through:"2026-12-30",sources:[{key:"YouTube Shorts",visits:1,requests:0,tickets:0,paid:0,cents:0}]}}}/>;
}`;
mkdirSync(route,{recursive:false});writeFileSync(route+"/page.tsx",fixture);
const server=spawn("node",["node_modules/next/dist/bin/next","dev","--webpack","--hostname","127.0.0.1","--port","4117"],{stdio:"inherit",env:{...process.env,NEXT_TELEMETRY_DISABLED:"1"}});
let browser;const base="http://127.0.0.1:4117";
try{
 let ok=false;
 for(let i=0;i<45;i++){try{const r=await fetch(base+"/media-test-local");if(r.ok){ok=true;break;}}catch{}await new Promise(r=>setTimeout(r,1000));}
 assert.ok(ok,"Fixture route failed");
 browser=await chromium.launch({headless:true});
 for(const width of [320,390,768,1440]){
  const page=await browser.newPage({viewport:{width,height:850}});
  await page.goto(base+"/media-test-local");
  await page.getByRole("heading",{name:"Media Command Center"}).waitFor();
  await page.getByText("Synthetic Buffer post").waitFor();
  const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Horizontal overflow at "+width);
  await fit();
  await page.getByRole("button",{name:"Pipeline",exact:true}).click();
  await page.getByRole("button",{name:"Edit",exact:true}).click();
  await page.getByRole("dialog").waitFor();
  await page.getByLabel("Title",{exact:true}).fill("Updated fixture");
  await page.route("**/api/admin/media",r=>r.fulfill({status:409,contentType:"application/json",body:JSON.stringify({error:"Synthetic concurrent edit conflict"})}));
  await page.getByRole("button",{name:"Save privately"}).click();
  await page.getByRole("alert").filter({hasText:"Synthetic concurrent edit conflict"}).waitFor();
  await page.getByRole("button",{name:"Close",exact:true}).click();
  for(const tab of ["Series","Assets","Performance","Integrations"]){
   await page.getByRole("button",{name:tab,exact:true}).click();await fit();
  }
  await page.getByLabel("Campaign URL").waitFor();assert.match(await page.getByLabel("Campaign URL").inputValue(),/utm_source=youtube_shorts/);
  await page.getByRole("button",{name:"Production",exact:true}).click();await fit();
  await page.getByRole("button",{name:"Fill empty draft fields"}).click();
  assert.match(await page.getByLabel("Script / storyboard").inputValue(),/verified|observed/);
  await page.getByRole("button",{name:"Jarvis brief",exact:true}).click();
  assert.match(await page.getByLabel("Jarvis production brief").inputValue(),/Do not publish/);
  await page.unroute("**/api/admin/media");
  let posted;
  await page.route("**/api/admin/media",r=>{
    posted=r.request().postDataJSON();
    return r.fulfill({json:{workspace:{revision:2,items:[posted.item],buffer:{},repair:{},updatedAt:"2026-12-30T12:00:00Z"}}});
  });
  await page.getByRole("button",{name:"Open concept / approval"}).click();
  await page.getByRole("dialog").getByLabel("Stage").selectOption("captured");
  await page.getByRole("button",{name:"Save concept and draft"}).click();
  await page.getByText("Concept and production draft saved privately.").waitFor();
  assert.equal(posted.item.stage,"captured");
  assert.match(posted.item.production.script,/observed symptom/);
  assert.equal(posted.item.approvedAt,null);
  await fit();
  await page.getByRole("button",{name:"Buffer handoff",exact:true}).click();await fit();
  assert.ok(await page.getByText("Not eligible for distribution").isVisible());
  await page.getByRole("button",{name:"Batch board",exact:true}).click();await fit();
  await page.getByRole("button",{name:"Calendar",exact:true}).click();await fit();
  await page.unroute("**/api/admin/media");
  const result=await page.request.get(base+"/api/admin/media");
  assert.equal(result.status(),401);
  assert.match(result.headers()["cache-control"],/no-store/);
  await page.goto(base+"/admin/media");assert.match(page.url(),/\/login\?next=/);
  console.log(width+"px: calendar, pipeline, edit/conflict, series, assets, metrics, integration, signed-out denial passed");
  await page.close();
 }
}finally{await browser?.close();server.kill("SIGTERM");rmSync(route,{recursive:true,force:true});}
