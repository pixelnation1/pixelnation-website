// Run with node --conditions=react-server --import tsx --test scripts/test-mail-reads.ts
import test from "node:test";
import assert from "node:assert/strict";
import { POST as timeline } from "@/app/api/mail-timeline/route";
import { POST as document } from "@/app/api/mail-document/route";

for (const [name, read] of [["timeline",timeline],["form",document]] as const) {
 test(name+" fails privately and distinguishes a bridge outage", async t => {
    const env=process.env;
    const mock=t.mock.method(globalThis,"fetch",async()=>new Response(null,{status:404}));
    try {
      process.env={...env,VERCEL_ENV:"production",PN_RF_BRIDGE_SECRET:"offline-only".repeat(5)};
      const req=(token:string, origin="https://example.invalid")=>new Request("https://example.invalid",{method:"POST",headers:{origin,"content-type":"application/json"},body:JSON.stringify({token})});
      const token="0".repeat(48);
      const verify=async (request:Request,status:number)=>{
        const response=await read(request);
        assert.equal(response.status,status);
        assert.equal(response.headers.get("cache-control"),"private, no-store");
        assert.equal(await response.text(),"");
      };
      await verify(req("RF-123"),404);
      await verify(req(token,"https://cross.invalid"),404);
      assert.equal(mock.mock.callCount(),0);
      await verify(req(token),404);
      assert.equal(mock.mock.callCount(),1);
      mock.mock.mockImplementation(async()=>new Response(null,{status:401}));
      await verify(req(token),503);
      mock.mock.mockImplementation(async()=>new Response(null,{status:503}));
      await verify(req(token),503);
    }finally{ process.env=env;mock.mock.restore() }
 });
}
