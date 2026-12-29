// Read-only production smoke test. No real form, account or service request is submitted.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const website="https://www.pixelnation.co"
const repair="https://www.getrepairforge.com"
const token="0".repeat(48)
const log=(...args)=>console.log("MAILQA",...args)
async function run(){
 const browser=await chromium.launch({headless:true,channel:'chrome'})
 try{
 for (const width of [390,1440,320,768]){
   const ctx=await browser.newContext({viewport:{width,height:width>800?960:844},isMobile:width<800,hasTouch:width<800,serviceWorkers:'block'})
   const page=await ctx.newPage()
   page.setDefaultTimeout(12000)
   const jsErrors=[]
   page.on('pageerror',e=>jsErrors.push(e.message.substring(0,120)))
   // No outbound mutation of any kind from the browser.
   await page.route('**/*',async route=>{
     const req=route.request()
     if(!['GET','HEAD'].includes(req.method()) || ![website,repair].includes(new URL(req.url()).origin))return route.abort()
     return route.continue()
   })
   async function go(path){
     let resp=await page.goto(path.startsWith('http')?path:website+path,{waitUntil:"domcontentloaded"})
     assert.equal(resp.status(),200)
     await page.waitForLoadState('load')
     log(width,new URL(page.url()).pathname,await page.locator('html').getAttribute("data-dpl-id"))
   }
   async function layout(target){
     await page.locator(target).first().waitFor()
     const info=await page.evaluate(sel=>{
       const w=document.documentElement.clientWidth
       const bad=Array.from(document.querySelectorAll(sel)).filter(n=>n.offsetWidth>0 && n.getBoundingClientRect().right>w+3).map(n=>n.name||n.id||n.tagName)
       return {width:w,delta:document.documentElement.scrollWidth-w,bad}
     },target)
     assert.ok(info.delta<=3&&!info.bad.length,JSON.stringify(info))
   }
   await go('/start-repair?category=console-repair&model=PlayStation%205&issue=hdmi')
   await page.locator('#contact-intake').selectOption("Mail-in")
   const form=page.locator('form').filter({has:page.locator('input[name=street]')})
   await form.waitFor()
   assert.equal(await form.count(),1)
   assert.equal(await form.locator('#model').inputValue(),'PlayStation 5')
   assert.match(await form.innerText(),/149\.99/)
   assert.equal(await form.locator('[name=confirmed]').isChecked(),false)
   assert.equal(await form.locator('[name=sms]').isChecked(),false)
   await layout('#model, #battery, input[name=street], #symptoms, #zip')
   await form.locator('#city, input[name=city]').first().fill("Sample City")
   await form.getByRole("button",{name:/Switch to Emporia drop-off/}).click()
   assert.equal(await page.locator('#contact-intake').inputValue(),'Walk-in')
   assert.equal(await page.locator('input[name=street]').count(),0)
   await page.locator('#contact-intake').selectOption("Mail-in")
   assert.equal(await form.locator('input[name=city]').inputValue(),"Sample City")
   log(width,"PASS priced wizard, shipping, local, shipping restoration")
   await go('/contact?repair=ps5-hdmi-repair&intake=mail-in')
   await page.waitForURL(/mail-in-repair/)
   await layout('input[name=street],#battery,#symptoms,#zip')
   assert.equal(await form.locator('#model').inputValue(),'PlayStation 5')
   assert.equal(await form.locator('#repairService').inputValue(),'Console Repair')
   assert.ok((await page.locator('body').innerText()).includes('reprint your form'))
   assert.ok(await page.locator('#track-mail-in input[name=link]').isVisible())
   log(width,"PASS legacy link, direct intake and reprint entry")
   await go('/contact?book=repair')
   await page.locator('#contact-service').selectOption('Phone Repair')
   await page.locator('#contact-intake').selectOption("Mail-in")
   await layout('input[name=street], #battery, #symptoms')
   assert.equal(await form.locator('#repairService').inputValue(),'Phone Repair')
   await go('/mobile-software-repair/request')
   await page.locator('#ms-method').selectOption({index:1})
   await page.getByRole('button',{name:'Continue to mail-in details'}).waitFor()
   await layout('#ms-method')
   log(width,"PASS generic and mobile software intake")
   await go(repair+'/tickets/mail-in')
   await page.waitForURL(/\/(login|sign-in)/)
   await layout('input[type=email],input[type=password],input[name=email]')
   assert.equal(jsErrors.length,0,JSON.stringify(jsErrors))
   log(width,"PASS protected RepairForge queue, zero uncaught JS errors")
   await ctx.close()
 }
 // Exercise the deployed read endpoints without a customer's link.
 for(const url of [website+"/api/mail-document",website+"/api/mail-timeline",repair+"/api/mail/document"]){
    const rf=url.startsWith(repair)
    const response=await fetch(url,{method:'POST',redirect:'error',headers:{'Content-Type':rf?'application/x-www-form-urlencoded':'application/json','Origin':rf?repair:website},body:rf?new URLSearchParams({token,kind:"packing"}):JSON.stringify({token})})
    assert.equal(response.status,404)
    assert.notEqual(response.headers.get("content-type"),"application/pdf")
    assert.match(response.headers.get("cache-control")||"",/no-store/)
    log(url,"PASS dummy token rejected and uncached")
 }
 }finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
