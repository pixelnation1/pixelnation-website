import assert from "node:assert/strict";
import { validateApplianceIntake } from "../lib/appliance-intake";
import { POST } from "../app/api/contact/route";

const applianceRequest = {
  appliance:"washer", brand:"Whirlpool", model:"TEST-123", symptom:"Won’t drain", details:"The washer fills but will not drain during the cycle.",
  errorCode:"F-test", serviceMethod:"On-site service", address:"100 Example Street", city:"Emporia", zip:"66801", preferredTime:"Tuesday afternoon",
};
const base = { inquiryId:"8135aee1-81de-49b2-9503-fada850d6c01", name:"Appliance Mock Test", email:"test@example.com", phone:"", service:"Appliance Repair", preferredContact:"Email", applianceRequest, smsConsent:false };
function request(body: unknown) { return new Request("https://example.com/api/contact", { method:"POST", body: JSON.stringify(body) }); }

async function main() {
  const summary = validateApplianceIntake(applianceRequest);
  assert.ok(summary);
  assert.equal(summary.appliance, "Washer");
  assert.match(summary.description, /Service location: 100 Example Street, Emporia, 66801/);
  assert.match(summary.description, /Preferred appointment window: Tuesday afternoon/);
  assert.equal(validateApplianceIntake({...applianceRequest, appliance:"not-listed"}), null);
  assert.equal(validateApplianceIntake({...applianceRequest, symptom:"No heat"}), null);
  assert.equal(validateApplianceIntake({...applianceRequest, zip:"bad"}), null);
  assert.equal(validateApplianceIntake({...applianceRequest, details:"x"}), null);
  assert.equal(validateApplianceIntake({...applianceRequest, serviceMethod:"Shop drop-off (by confirmation)", city:"", zip:"", address:""}), null);
  assert.equal(validateApplianceIntake({...applianceRequest, serviceMethod:"Not sure"}), null);
  assert.equal(validateApplianceIntake({...applianceRequest, address:""}), null);
  assert.equal(validateApplianceIntake({...applianceRequest, city:""}), null);
  const savedFetch=globalThis.fetch, savedEnv={...process.env};
  const calls: {url:string,body:Record<string,unknown>}[]=[];
  try {
    process.env.VERCEL_ENV="preview";
    globalThis.fetch=async () => {throw new Error("Preview must never call a live provider");};
    let response=await POST(request(base));
    assert.equal(response.status,403);

    process.env.VERCEL_ENV="production";
    process.env.CONTACT_WEBHOOK_URL="https://example.com/mock-delivery";
    process.env.PN_RF_BRIDGE_SECRET="fake-test-secret-only-not-production-1234567890";
    globalThis.fetch=async (input,init) => {
      const url=String(input), body=JSON.parse(String(init?.body));
      calls.push({url,body});
      if(url.includes("/api/pixelnation-inquiries")) return Response.json({id:"pn-"+base.inquiryId});
      if(url.includes("/api/integrations/pixelnation")) {
        assert.ok(new Headers(init?.headers).get("x-pn-signature"));
        assert.equal(body.op,"quote");
        assert.equal(body.quote.device_type,"Appliance - Washer");
        assert.equal(body.quote.brand,"Whirlpool");
        assert.equal(body.quote.model,"TEST-123");
        assert.match(body.quote.issue,/Tuesday afternoon/);
        assert.match(body.quote.issue,/100 Example Street/);
        return Response.json({received:base.inquiryId});
      }
      assert.equal(url,"https://example.com/mock-delivery");
      assert.match(body.text,/RepairForge · Quote Center · Website/);
      return new Response(null,{status:204});
    };
    response=await POST(request({...base,service:"General Question"}));
    assert.equal(response.status,400); assert.equal(calls.length,0);
    response=await POST(request({...base, applianceRequest:{...applianceRequest, address:""}}));
    assert.equal(response.status,400); assert.equal(calls.length,0);
    response=await POST(request({...base, applianceRequest:undefined, description:"Generic appliance request"}));
    assert.equal(response.status,400); assert.equal(calls.length,0);
    response=await POST(request(base));
    assert.equal(response.status,200); assert.equal((await response.json()).ok,true);
    assert.equal(calls.length,3);
    assert.equal(calls[0].body.draft,undefined);
    console.log("PASS appliance validation, preview isolation, structured RepairForge mapping, HQX intake and notification");
  } finally {
    globalThis.fetch=savedFetch;
    for(const key of Object.keys(process.env)) if (!(key in savedEnv)) delete process.env[key];
    Object.assign(process.env,savedEnv);
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
