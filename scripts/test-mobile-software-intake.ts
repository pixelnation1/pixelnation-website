import assert from "node:assert/strict";
import { POST } from "../app/api/contact/route";
import { mobileSoftwareQuoteFields, validateMobileSoftwareIntake } from "../lib/mobile-software-intake";
import { MOBILE_SOFTWARE_SERVICES, DATA_PREFERENCES, INTAKE_METHODS, softwarePrice, servicePrice } from "../lib/mobile-software";
const requestBody={service:"boot-loop",brand:"Samsung",model:"SM-S921U",deviceType:"Phone",firmware:"Android test version",carrier:"Test carrier",details:"The phone restarts at the startup logo after a failed update.",method:INTAKE_METHODS[1],dataPreference:DATA_PREFERENCES[0],ownership:true,consent:true};
const base={inquiryId:"8135aee1-81de-49b2-9503-fada850d6c01",name:"Preview Customer",email:"preview@example.com",phone:"",service:"Phone Repair",preferredContact:"Email",smsConsent:false,mobileSoftwareRequest:requestBody};
const request=(payload:unknown)=>new Request("https://example.com/api/contact",{method:"POST",body:JSON.stringify(payload)});
async function main(){
  assert.equal(new Set(MOBILE_SOFTWARE_SERVICES.map(s=>s.slug)).size,32);
  for(const s of MOBILE_SOFTWARE_SERVICES){const parsed=validateMobileSoftwareIntake({...requestBody,service:s.slug,price:0});assert.ok(parsed);assert.ok(parsed.description.includes(servicePrice(s)));}
  assert.equal(softwarePrice(MOBILE_SOFTWARE_SERVICES.find(s=>s.slug==="blacklist-check")!.price),"$14.99");
  assert.equal(servicePrice(MOBILE_SOFTWARE_SERVICES.find(s=>s.slug==="google-account-recovery")!),"$59.99");
  assert.equal(servicePrice(MOBILE_SOFTWARE_SERVICES.find(s=>s.slug==="advanced-data-recovery")!),"$500 + storage");
  assert.match(validateMobileSoftwareIntake({...requestBody,service:"advanced-data-recovery"})!.description,/Storage media is separately quoted/);
  assert.equal(servicePrice(MOBILE_SOFTWARE_SERVICES.find(s=>s.slug==="original-device-identity")!),"Custom quote");
  assert.equal(softwarePrice(MOBILE_SOFTWARE_SERVICES.find(s=>s.slug==="original-imei-recovery")!.price),"$129.99");
  assert.equal(softwarePrice(MOBILE_SOFTWARE_SERVICES.find(s=>s.slug==="board-level-network")!.price),"Custom quote");
  assert.match(validateMobileSoftwareIntake({...requestBody,service:"original-imei-recovery"})!.description,/Original identity only/);
  assert.equal(validateMobileSoftwareIntake({...requestBody,ownership:false}),null);
  assert.equal(validateMobileSoftwareIntake({...requestBody,consent:false}),null);
  assert.equal(validateMobileSoftwareIntake({...requestBody,dataPreference:"Erase now"}),null);
  assert.equal(validateMobileSoftwareIntake({...requestBody,service:"unknown"}),null);
  const expected=mobileSoftwareQuoteFields(validateMobileSoftwareIntake(requestBody)!);
  const savedFetch=globalThis.fetch,savedEnv={...process.env};let calls=0;
  try{
    process.env.VERCEL_ENV="preview";globalThis.fetch=async()=>{throw new Error("Preview must not call live providers");};
    const preview=await POST(request(base));assert.equal(preview.status,200);assert.deepEqual(await preview.json(),{ok:true,preview:true,quote:expected});
    assert.equal((await POST(request({...base,mobileSoftwareRequest:{...requestBody,ownership:false}}))).status,400);
    assert.equal((await POST(request({...base,applianceRequest:{}}))).status,400);
    process.env.VERCEL_ENV="production";process.env.CONTACT_WEBHOOK_URL="https://example.com/mock";process.env.PN_RF_BRIDGE_SECRET="fake-test-secret-only-not-production-1234567890";
    globalThis.fetch=async(input,init)=>{calls++;const url=String(input),body=JSON.parse(String(init?.body));
      if(url.includes("/api/pixelnation-inquiries")){assert.equal(body.draft,undefined);assert.match(body.message,/Preserve data/);return Response.json({id:"pn-"+base.inquiryId});}
      if(url.includes("/api/integrations/pixelnation")){assert.ok(new Headers(init?.headers).get("x-pn-signature"));assert.equal(body.op,"quote");for(const [key,value] of Object.entries(expected))assert.equal(body.quote[key],value);assert.equal(body.id,base.inquiryId);return Response.json({received:base.inquiryId});}
      assert.equal(url,"https://example.com/mock");assert.match(body.text,/RepairForge · Quote Center · Website/);return new Response(null,{status:204});};
    const response=await POST(request(base));assert.equal(response.status,200);assert.equal((await response.json()).ok,true);assert.equal(calls,3);
    console.log("PASS: all 32 service prices; ownership and authorization; preview isolation; canonical RepairForge quote mapping; signed bridge and notifications (mocked)");
  }finally{globalThis.fetch=savedFetch;for(const key of Object.keys(process.env))if(!(key in savedEnv))delete process.env[key];Object.assign(process.env,savedEnv);}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
