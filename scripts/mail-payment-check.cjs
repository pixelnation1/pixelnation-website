// Production browser check. Intercept every timeline POST and block other writes.
const {chromium} = require("playwright");
const assert = require("node:assert/strict");
const web = "https://www.pixelnation.co";
const rf = "https://www.getrepairforge.com";
const token = "0".repeat(48);
const link = rf+"/portal/"+token;
const base = {state:"due",totalCents:14999, paidCents:5000,dueCents:9999,canPay:false};
async function run(){
  const browser = await chromium.launch({channel:"chrome",headless:true});
  try {
    for (const width of [390,1440,320,768]) {
      const ctx = await browser.newContext({viewport:{width,height:900},serviceWorkers:"block",isMobile:width<768,hasTouch:width<768});
      const page = await ctx.newPage();
      const errors=[];
      let payment,requests=0;
      page.setDefaultTimeout(12000);
      page.on("pageerror",err=>errors.push(err.message.slice(0,80)));
      await page.route("**/*",route=>{
        const r=route.request();
        if(r.method()==="POST"&&r.url()===web+"/api/mail-timeline"){
          assert.deepEqual(r.postDataJSON(),{token});
          requests++;
          return route.fulfill({json:{number:"RF-000000",stage:14,status:"Awaiting Payment",events:[],payment}});
        }
        if(r.method()!=="GET" || new URL(r.url()).origin!==web || r.url().includes(token)) return route.abort();
        return route.continue();
      });
      const response=await page.goto(web+"/mail-in-repair#track-mail-in",{waitUntil:"load"});
      assert.equal(response.status(),200);
      const box=page.locator("#track-mail-in");
      const input=box.locator('input[name="link"]');
      const button=box.locator("form").first().locator("button");
      await input.fill(link);
      for(const [value,title] of [[base,"Online payment is unavailable"],[{...base,canPay:true},"Review and pay in RepairForge"],[{state:"pending"},"Payment pending"],[{state:"review"},"Payment under review"],[{...base,state:"paid",dueCents:0,paidCents:14999},"Paid in full"]]){
        payment=value;
        await button.click();
        await box.getByText(title,{exact:false}).first().waitFor();
        const summary=box.locator('section[aria-label="Repair payment"]');
        const anchor=summary.locator("a");
        assert.equal(await anchor.getAttribute("href"),link);
        assert.equal(await anchor.getAttribute("referrerpolicy"),"no-referrer");
        assert.equal(await summary.getByText("Review and pay in RepairForge").count(),value.canPay?1:0);
        assert.equal((await summary.innerText()).includes("$99.99"),value.state==="due");
        assert.ok(await summary.evaluate(s=>s.scrollWidth<=s.clientWidth+1&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
      }
      await input.fill("changed");
      await box.locator('section[aria-label="Repair payment"]').waitFor({state:"detached"});
      assert.equal(requests,5);
      assert.deepEqual(errors,[]);
      console.log("MAILQA",width,"PASS deployed timeline, 5 intercepted states, portal destination, layout, stale clearing");
      await ctx.close();
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(String(e).slice(0,420));process.exitCode=1});
