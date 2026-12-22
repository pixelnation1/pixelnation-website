import assert from "node:assert/strict";
import { reviewReason, readBoundedJson, BodyTooLarge, clientIp, crossSite } from "../lib/contact-guard";
import { POST } from "../app/api/contact/route";

async function main() {
  assert.equal(reviewReason("Customer", "person@example.com", "My phone is fucking broken; please help."), null);
  assert.equal(reviewReason("Customer", "person@example.com", "I'm upset with you because I think the repair was overpriced."), null);
  assert.equal(reviewReason("Customer", "person@example.com", "You are a worthless piece of shit."), "directed_abuse");
  assert.equal(reviewReason("Customer", "person@example.com", "I am going to hurt you."), "violent_language");
  assert.equal(reviewReason("Customer", "person@example.com", "Can I get an estimate?", "PERSON@example.com"), "review_sender");
  await assert.rejects(readBoundedJson(new Request("https://example.com", { method:"POST", body:"x".repeat(100) }), 50), BodyTooLarge);
  assert.equal(clientIp(new Request("https://example.com", { headers: { "x-vercel-forwarded-for":"192.0.2.9", "x-real-ip":"invalid" } })), "192.0.2.9");
  assert.equal(crossSite(new Request("https://www.pixelnation.co/api/contact", { headers:{ origin:"https://example.com" } })), true);
  const base = {inquiryId:"8135aee1-81de-49b2-9503-fada850d6c01", name:"Synthetic Customer", email:"test@example.com", phone:"620-555-0101", service:"General Question", description:"I would like a quote to repair my device.", preferredContact:"Email", smsConsent:false};
  const saved = {...process.env}, originalFetch = globalThis.fetch;
  const calls: string[] = [];
  const request=(body:unknown, headers:Record<string,string>={})=>new Request("https://www.pixelnation.co/api/contact",{method:"POST",headers:{"Content-Type":"application/json","x-vercel-forwarded-for":"192.0.2.5",...headers},body:JSON.stringify(body)});
  let limited = false, storageFailed = false, restricted = false;
  try {
    process.env.VERCEL_ENV="production";
    process.env.NEXT_PUBLIC_SUPABASE_URL="https://example.com";
    process.env.SUPABASE_SERVICE_ROLE_KEY="synthetic-test-key";
    process.env.CONTACT_WEBHOOK_URL="https://example.com/mock-delivery";
    delete process.env.AI_GATEWAY_API_KEY;
    delete process.env.VERCEL_OIDC_TOKEN;
    delete process.env.PN_FORM_REVIEW_EMAILS;
    globalThis.fetch=async (input,init)=>{
      const url=String(input); calls.push(url);
      if(url.endsWith("/rpc/pn_contact_rate_allow")){
        const p=JSON.parse(String(init?.body)); assert.match(p.p_key,/^[a-f0-9]{64}$/);
        assert.notEqual(p.p_key,"192.0.2.5"); return Response.json(!limited);
      }
      if(url.endsWith("/rpc/pn_security_sender_match")){const p=JSON.parse(String(init?.body));assert.equal(p.p_email,base.email);assert.equal(p.p_phone,"6205550101");return Response.json(restricted);}
      if(url.endsWith("/pn_contact_review")){
        const p=JSON.parse(String(init?.body)); assert.equal(p.inquiry_id,base.inquiryId);
        assert.equal(p.client_ip,"192.0.2.5");assert.equal(p.reason,restricted?"review_sender":"directed_abuse");
        return new Response(null,{status:storageFailed?503:201});
      }
      if(url.includes("/api/pixelnation-inquiries"))return Response.json({id:"pn-"+base.inquiryId});
      assert.equal(url,"https://example.com/mock-delivery");
      return new Response(null,{status:204});
    };
    assert.equal((await POST(request({...base,contactWebsite:"bot"}))).status,400);
    assert.equal((await POST(request(base,{origin:"https://invalid.example"}))).status,403);
    assert.equal((await POST(request({...base,smsConsentSource:42}))).status,400);
    assert.equal((await POST(request({...base,description:"x".repeat(70000)}))).status,413);
    assert.equal(calls.length,0);
    assert.equal((await POST(request({...base,description:"You are a worthless piece of shit."}))).status,200);
    assert.deepEqual(calls,["https://example.com/rest/v1/rpc/pn_contact_rate_allow","https://example.com/rest/v1/pn_contact_review"]);
    calls.length=0; storageFailed=true;
    assert.equal((await POST(request({...base,description:"You are a worthless piece of shit."}))).status,503);
    assert.equal(calls.length,2);
    calls.length=0; limited=true;
    const limitedResponse=await POST(request(base));assert.equal(limitedResponse.status,429);assert.ok(limitedResponse.headers.get("retry-after"));assert.equal(calls.length,1);
    calls.length=0; limited=false;
    assert.equal((await POST(request(base))).status,200);
    assert.equal(calls.length,4);assert.ok(calls[2].includes("/api/pixelnation-inquiries"));assert.equal(calls[3],"https://example.com/mock-delivery");
    calls.length=0; restricted=true; storageFailed=false;
    assert.equal((await POST(request(base))).status,200);
    assert.deepEqual(calls,["https://example.com/rest/v1/rpc/pn_contact_rate_allow","https://example.com/rest/v1/rpc/pn_security_sender_match","https://example.com/rest/v1/pn_contact_review"]);
    restricted=false;
    calls.length=0; process.env.VERCEL_ENV="preview";
    assert.equal((await POST(request(base))).status,403);assert.equal(calls.length,0);
    console.log("PASS: normal, complaint, review, private storage failure, rate limit, cross-site, honeypot, malformed and large body, preview isolation.");
  } finally {
    globalThis.fetch=originalFetch;
    for(const key of Object.keys(process.env)) if(!(key in saved))delete process.env[key];
    Object.assign(process.env,saved);
  }
}
main().catch(error=>{console.error(error);process.exitCode=1});
