// Read-only production smoke test. No real form, account or service request is submitted.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const website="https://www.pixelnation.co"
const repair="https://www.getrepairforge.com"
const token="0".repeat(48)
const log=(...args)=>console.log("MAILQA",...args)
async function homepage({page,width,go,layout,lookups}) {
 const header=page.getByRole('banner').first()
 const nav=header.locator('nav[aria-label="Main"]')
 const compact=width<1024
 const quick=page.getByRole('navigation',{name:/Quick repair actions/i})
 const opener=header.getByRole('button',{name:/^open menu$/i})
 const main=page.locator('main')
 const local=main.getByRole('link',{name:/^Start Local Repair/i}).first()
 const nationwide=main.getByRole('link',{name:/^Mail In Your Device/i}).first()
 const trackPath='/#track-repair'
 const activate=async control=>width<800?control.tap():control.click()
 async function link(control,href) {
   await control.waitFor()
   assert.equal(await control.getAttribute('href'),href)
   return control
 }
 async function clearTarget(control) {
   await control.waitFor()
   const {uncovered,label,x,y,w,h}=await control.evaluate(el=>{
     const r=el.getBoundingClientRect()
     const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)
     return {uncovered:el.contains(hit),label:el.innerText,x:r.x,y:r.y,w:r.width,h:r.height}
   })
   assert.ok(uncovered&&x>=-1&&x+w<=width+1,`Hidden, clipped or covered action at ${width}px: ${label} ${JSON.stringify({x,y,w,h})}`)
 }
 async function home() {
   await go('/')
   await main.locator('#hero-heading').waitFor()
   await page.evaluate(()=>document.fonts.ready.then(()=>true))
 }
 await home()
 assert.equal(await main.locator('h1').count(),1)
 assert.match(await main.locator('#hero-heading').innerText(),/Broken device\?\s*We[’']ve got you covered\./i)
 const heroImage=page.locator('section[aria-labelledby="hero-heading"] img').first()
 await heroImage.evaluate(e=>e.decode())
 assert.ok(await heroImage.evaluate(e=>e.naturalWidth>0))
 await clearTarget(await link(local,'/start-repair'))
 await clearTarget(await link(nationwide,'/mail-in-repair'))
 await clearTarget(await link(header.getByRole('link',{name:'PixelNation home'}),'/'))
 const services=main.locator('section[aria-labelledby="devices-heading"]')
 for(const service of ['phone-repair','computer-repair','console-repair','data-recovery','board-repair','appliance-repair']) {
   const card=services.locator('article').filter({has:page.locator('h3 a[href="/'+service+'"]')})
   const href=service==='appliance-repair'?'/appliance-repair/request':
     ['board-repair','data-recovery'].includes(service)?'/contact?repair='+service+'#contact-form':'/start-repair?category='+service
   await link(card.getByRole('link',{name:/Start repair|Request a visit/i}),href)
 }
 const remote=main.locator('section[aria-labelledby="nationwide-heading"]')
 for(const code of ['ps5-hdmi-repair','xbox-repair','board-repair','data-recovery']) {
   const href='/mail-in-repair?repair='+code+'#mail-in-request'
   await link(remote.locator('a[href="'+href+'"]'),href)
 }
 await layout('main article a, main [aria-labelledby="hero-heading"] a, main [aria-labelledby="nationwide-heading"] a')
 log(width,'PASS six service routes and four direct mail-in links')
 assert.equal(await nav.isVisible(),!compact)
 assert.equal(await opener.isVisible(),compact)
 assert.equal(await quick.isVisible(),width<768)
 if(width>=640)await clearTarget(header.locator('a[href="/start-repair"]:visible').first())
 const headerTrack=header.locator('a[href="/#track-repair"]:visible').first()
 await clearTarget(headerTrack)
 if(width<768) {
   assert.equal(await quick.evaluate(n=>getComputedStyle(n).position),'fixed')
   for(const href of ['tel:+16207797158','/start-repair','/mail-in-repair'])
     await clearTarget(quick.locator('a[href="'+href+'"]'))
 }
 const toggle=name=>nav.getByRole('button',{name:new RegExp('^'+name+'$','i')})
 if(compact) {
   await activate(opener)
   await nav.waitFor()
   assert.equal(await quick.isVisible(),false)
   assert.equal(await header.getByRole('button',{name:/^close menu$/i}).getAttribute('aria-expanded'),'true')
 }
 await link(header.locator('a[href="/#visit"]:visible').first(),'/#visit')
 await link(header.locator('a[href="tel:+16207797158"]:visible').first(),'tel:+16207797158')
 await link(header.locator('a[href="/login"]:visible').first(),'/login')
 for(const [label,href] of [['Mail-In Repair','/mail-in-repair'],['Academy','/training'],['Contact','/contact']])
   await link(nav.getByRole('link',{name:new RegExp('^'+label+'$','i')}),href)
 for(const label of ['Repair','Shop','Community']) {
   const button=toggle(label)
   assert.equal(await button.getAttribute('aria-expanded'),'false')
   if(label==='Repair')await button.press('Enter')
   else await activate(button)
   const target=await button.getAttribute('aria-controls')
   assert.ok(target,label+' missing aria-controls')
   const group=page.locator('[id="'+target+'"]')
   await group.waitFor()
   assert.equal(await button.getAttribute('aria-expanded'),'true')
   await group.getByRole('link').first().waitFor()
   if(label==='Repair') {
     for(const href of ['/repairs','/appliance-repair','/phone-repair','/#find-a-repair'])
       await link(group.locator('a[href="'+href+'"]'),href)
     if((width===390||width===1440) && await page.locator('dialog[aria-labelledby="offer-title"]').count()) {
       // The coupon timer fires at 8s. It must never cover an open menu.
       await page.waitForTimeout(8300)
       assert.equal(await page.locator('dialog[open]').count(),0)
       await clearTarget(group.getByRole('link').first())
       log(width,'PASS no coupon overlay while using navigation')
     }
   }
   if(label==='Shop')
     for(const href of ['/tcg','/3d-printing','/3d-printing/track'])
       await link(group.locator('a[href="'+href+'"]'),href)
   if(label==='Community')await link(group.getByRole('link',{name:/Collector Hub/i}),'/collector-hub')
   await layout('header nav a,header nav button')
   if(label==='Repair') {
     await page.keyboard.press('Tab')
     assert.equal(await group.evaluate(el=>el.contains(document.activeElement)),true)
     await page.keyboard.press('Escape')
     await group.waitFor({state:'hidden'})
     assert.equal(await button.evaluate(el=>document.activeElement===el),true)
     assert.equal(await nav.isVisible(),true)
   }else{
     await activate(button)
     await group.waitFor({state:'hidden'})
   }
 }
 if(compact) {
   await page.keyboard.press('Escape')
   await nav.waitFor({state:'hidden'})
   assert.equal(await opener.evaluate(el=>document.activeElement===el),true)
   assert.equal(await quick.isVisible(),width<768)
 }
 await layout('header a,header button,main #hero-heading,main #price-search,main #track-repair a')
 log(width,'PASS hero choices, unobstructed actions, primary navigation, disclosure controls and Escape')
 await activate(headerTrack)
 await page.waitForURL(website+trackPath)
 const tracker=page.locator('#track-repair')
 const lookup=tracker.locator('input[name=code]')
 await lookup.waitFor()
 await page.waitForFunction(()=>{
   const r=document.querySelector('#track-repair').getBoundingClientRect()
   return r.top>=0 && r.top<window.innerHeight/2
 })
 // Wait for the native anchor scroll and images above the tracker to settle.
 await page.waitForFunction(()=>{
   const el=document.querySelector('#track-repair')
   const r=el.getBoundingClientRect()
   window.qaStable=window.qaTop===r.top?(window.qaStable||0)+1:0
   window.qaTop=r.top
   return window.qaStable>=5 && r.top>=0 && r.top<window.innerHeight/2
 })
 await page.evaluate(()=>{
   window.qaEvents=[]
   for(const type of ['click','pointerdown','submit','invalid'])document.addEventListener(type,e=>{
     window.qaEvents.push([type,e.target.tagName,Math.round(e.target.getBoundingClientRect().y)])
   },true)
 })
 await lookup.fill('RF-00000')
 await tracker.locator('input[name=contact]').fill('demo@example.invalid')
 const checkStatus=tracker.getByRole('button',{name:/Check repair status/i})
 assert.equal(await lookup.inputValue(),'RF-00000')
 assert.equal(await tracker.locator('input[name=contact]').inputValue(),'demo@example.invalid')
 // Exercise the actual overlap zone instead of allowing automatic centering.
 const short = {320:635,390:600,412:610}[width]
 const initial=page.viewportSize()
 if(short){
   await page.setViewportSize({width,height:short})
   await quick.waitFor({state:"hidden"})
   await checkStatus.evaluate(button=>{
      const rect=button.getBoundingClientRect()
      window.scrollBy({top:rect.top+rect.height/2-(innerHeight-38),behavior:"instant"})
   })
   await page.waitForFunction(()=>{
     const rect=document.querySelector('#track-repair button[type=submit]').getBoundingClientRect()
     return Math.abs(rect.top+rect.height/2-(innerHeight-38))<3
   })
   const rect=await checkStatus.boundingBox()
   await clearTarget(checkStatus)
   await page.touchscreen.tap(Math.floor(rect.x+rect.width/2),Math.floor(rect.y+rect.height/2))
 }else await activate(checkStatus)
 try { await tracker.getByText('Waiting for parts',{exact:true}).waitFor() }
 catch(e) {
   log(width,'tracker diagnostic',lookups.length,await page.evaluate(()=>[window.qaEvents,location.pathname,document.querySelector('#track-repair')?.getBoundingClientRect().top,document.querySelector('[role="alert"]')?.textContent?.slice(0,100)]))
   throw e
 }
 assert.deepEqual(lookups,[{code:'RF-00000',contact:'demo@example.invalid'}])
 if(short){
    log(width,short,'PASS bottom-edge tracker tap reached the intended form exactly once')
    await page.setViewportSize(initial)
    await quick.waitFor({state:"visible"})
 }
 await tracker.getByRole('button',{name:/check another repair/i}).click()
 assert.equal(await lookup.inputValue(),'')
 await layout('#track-repair input,#track-repair button')
 await activate(tracker.locator('a[href="/mail-in-repair#track-mail-in"]'))
 await page.waitForURL(website+'/mail-in-repair#track-mail-in')
 await page.locator('#track-mail-in input[name=link]').waitFor()
 log(width,'PASS in-store tracker with intercepted status, reset and separate private mail-in tracking')
 await home()
 await activate(nationwide)
 await page.waitForURL(website+'/mail-in-repair')
 await page.locator('#mail-in-request input[name=street]').waitFor()
 await activate(header.locator('a[href="#track-mail-in"]:visible').first())
 await page.waitForURL(website+'/mail-in-repair#track-mail-in')
 await page.locator('#track-mail-in input[name=link]').waitFor()
 await home()
 await activate(local)
 await page.waitForURL(website+'/start-repair')
 await main.locator('a[href="/start-repair?category=console-repair"]').first().waitFor()
 assert.equal(await quick.isVisible(),false)
 await home()
 const search=page.locator('#find-a-repair #price-search')
 await search.fill('PS5 HDMI')
 const result=main.getByRole('link',{name:/PlayStation 5.*HDMI.*149\.99/i}).first()
 await result.waitFor()
 await search.press('Escape')
 assert.equal(await search.inputValue(),'')
 await search.fill('PS5 HDMI')
 await activate(result)
 await page.waitForURL(url=>url.pathname==='/start-repair'&&url.searchParams.get('model')==='PlayStation 5'&&url.searchParams.get('issue')==='hdmi')
 await page.locator('#contact-intake').waitFor()
 log(width,'PASS local repair, nationwide repair and price search through to the PS5 intake')
}
// Use only synthetic content. The context intercepts all contact POSTs and
// refuses any other requests that could create a repair or contact a provider.
async function bookingPaths({page,width,go,layout,intakes,replies}) {
 const contact={name:"Sample Only",email:"qa@example.invalid"}
 const address={street:"123 Example Street",city:"Emporia",state:"KS",zip:"66801"}
 const issue="Restarts after a system update."
 const field=(form,name)=>form.locator('[name="'+name+'"]')
 const find=selector=>page.locator("main form").filter({has:page.locator(selector)})
 // Native invalid-field focus can start a compositor scroll on touch screens.
 // Verify it reveals the right field and wait for that motion to finish.
 const settled=async locator=>{
   await page.waitForFunction(el=>{
     const r=el.getBoundingClientRect(),v=window.visualViewport
     const x=r.left+r.width/2,y=r.top+r.height/2
     const seen=y>(v?.offsetTop||0) && y<(v?.height||innerHeight)+(v?.offsetTop||0) && el.contains(document.elementFromPoint(x,y))
     const key=[x,y,scrollY,v?.offsetTop,v?.scale].join(',')
     el.qaFrames=seen && el.qaPosition===key ? (el.qaFrames||0)+1:0
     el.qaPosition=key
     return el.qaFrames>=6
   },await locator.elementHandle())
 }
 const use=async locator=>{
   // Finish scrolling before the touch, including on very tall intake forms.
   await locator.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}))
   return width<800?locator.tap():locator.click()
 }
 const submit=form=>use(form.locator('button[type=submit]'))
 const fill=async(form,values)=>{
   for(const [name,v] of Object.entries(values))await field(form,name).fill(v)
 }
 const choose=(form,name,value)=>field(form,name).selectOption(value)
 const fit=async()=>{
   await layout('main form input:not([type=hidden]),main form textarea,main form select,main form button[type=submit]')
 }
 const send=async(form,result)=>{
   const before=intakes.length
   await fit()
   await submit(form)
   await page.locator('main').getByText(result).first().waitFor()
   assert.equal(intakes.length,before+1)
   const data=intakes.at(-1)
   assert.equal(data.email,contact.email)
   assert.equal(data.smsConsent,false)
   assert.equal(data.contactWebsite,"")
   assert.match(data.inquiryId,/^[0-9a-f-]{36}$/i)
   assert.equal(page.url().includes("example.invalid"),false)
   return data
 }
 const ref=/PN-SAMPLE/
 const received=/Mail-in request received/i
 const local=find('#contact-name')
 const mail=find('input[name=street]')
 const mobile=find('#ms-method')

 await go('/contact')
 await choose(local,'service','General Question')
 await fill(local,{...contact,description:"Is the shop open this weekend?",phone:"123"})
 await local.locator('input[name=preferredContact][value=Email]').check()
 const count=intakes.length
 await submit(local)
 await local.locator('#contact-phone[aria-invalid=true],#contact-phone-error,#contact-phone:invalid').first().waitFor({state:'attached'})
 assert.equal(intakes.length,count)
 await local.locator('#contact-phone:focus').waitFor()
 await field(local,'phone').fill('6205550101')
 assert.equal(await field(local,'phone').inputValue(),'6205550101')
 const general=await send(local,ref)
 assert.equal(general.service,"General Question")
 assert.equal(general.preferredContact,"Email")
 assert.ok(!general.mailInRequest && !general.partnerApplication)
 log(width,"PASS invalid phone blocked and general message sent to fixture")

 await go('/contact?book=repair')
 await choose(local,'service','Computer Repair')
 await choose(local,'intake','Walk-in')
 await fill(local,{...contact,description:"Laptop shuts off during startup."})
 await choose(local,'intake','Mail-in')
 assert.equal(await field(mail,'email').inputValue(),contact.email)
 assert.equal(await field(mail,'symptoms').inputValue(),"Laptop shuts off during startup.")
 await use(mail.getByRole('button',{name:/Switch to Emporia drop-off/}))
 assert.equal(await field(local,'name').inputValue(),contact.name)
 const booking=await send(local,ref)
 assert.equal(booking.service,'Computer Repair')
 assert.match(booking.description,/Walk-in/i)
 assert.ok(!booking.mailInRequest)
 log(width,"PASS general booking switches to mail-in and back without losing customer details")

 await go('/start-repair?category=console-repair')
 await use(page.locator('main').getByRole('link',{name:'PlayStation 5',exact:true}).first())
 await page.waitForURL(url=>url.searchParams.get('model')==='PlayStation 5',{waitUntil:'load'})
 await use(page.locator('main a[href*="issue=hdmi"]').first())
 await page.waitForURL(url=>url.searchParams.get('issue')==='hdmi',{waitUntil:'load'})
 await page.locator('#contact-intake').waitFor()
 await page.evaluate(()=>document.fonts.ready.then(()=>null))
 await fit()
 const notes=field(local,'description')
 assert.equal(await notes.getAttribute('placeholder'),'What happened to the device?')
 assert.equal(await notes.evaluate(el=>el.scrollHeight<=el.clientHeight+1),true)
 assert.equal(await page.locator('main aside img').first().evaluate(el=>el.style.maxWidth),'100%')
 log(width,'PASS compact notes hint fits and device image size is limited before CSS')
 assert.equal(await field(local,'intake').inputValue(),'Walk-in')
 await fill(local,{...contact,description:"HDMI connector is loose."})
 const priced=await send(local,ref)
 assert.equal(priced.service,'Console Repair')
 assert.equal(priced.deviceType,'PlayStation 5')
 assert.match(priced.description,/149\.99/)
 assert.ok(!priced.mailInRequest)
 log(width,"PASS console chooser, HDMI price and in-store submission")

 await go('/contact?book=repair')
 await choose(local,'service','Appliance Repair')
 await page.waitForURL(url=>url.pathname==='/appliance-repair/request',{waitUntil:'load'})
 const service=find('#appliance')
 await choose(service,'appliance','washer')
 await choose(service,'symptom',{index:1})
 await fill(service,{...contact,details:"Washer will not drain after a cycle.",address:address.street,city:address.city,zip:address.zip})
 const beforeZip=intakes.length
 await field(service,'zip').fill('66')
 await submit(service)
 await service.locator('[name=zip]:invalid:focus').waitFor()
 await settled(field(service,'zip'))
 assert.equal(intakes.length,beforeZip)
 await field(service,'zip').fill(address.zip)
 await field(service,'zip').blur()
 assert.equal(await field(service,'zip').evaluate(el=>el.validity.valid),true)
 await service.locator('button[type=submit]').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
 await settled(service.locator('button[type=submit]'))
 log(width,'PASS native appliance ZIP validation blocks the request and lets the customer correct it')
 const onSite=await send(service,/Appliance request received/i)
 assert.equal(onSite.service,"Appliance Repair")
 assert.equal(onSite.applianceRequest.appliance,"washer")
 assert.equal(onSite.applianceRequest.serviceMethod,"On-site service")
 assert.equal(onSite.applianceRequest.zip,address.zip)
 assert.ok(!onSite.mailInRequest)
 log(width,"PASS appliance handoff and on-site request")

 for(const shipping of [false,true]){
   await go('/mobile-software-repair/request')
   await choose(mobile,'service','diagnostics')
   await choose(mobile,'brand','Samsung')
   await choose(mobile,'method',{index:shipping?1:0})
   await fill(mobile,{...contact,model:"Galaxy S24",details:issue})
   if(!shipping){
     const initial=intakes.length
     await submit(mobile)
     await mobile.locator('[name=ownership]:invalid:focus').waitFor()
     await settled(field(mobile,'ownership'))
     assert.equal(intakes.length,initial)
     log(width,'PASS native validation focuses missing Android ownership and blocks the request')
   }
   for(const name of ['ownership','consent']){
     assert.equal(await field(mobile,name).isChecked(),false)
     await field(mobile,name).check()
   }
   const before=intakes.length
   if(shipping){
     await submit(mobile)
     await field(mail,'street').waitFor()
     assert.equal(intakes.length,before)
     assert.match(await field(mail,'model').inputValue(),/Galaxy S24/)
     assert.equal(await field(mail,'symptoms').inputValue(),issue)
     await fill(mail,address)
     await choose(mail,'battery','No known battery damage')
     await field(mail,'confirmed').check()
   }
   const data=await send(shipping?mail:mobile,shipping?received:/^Request received$/i)
   const software=shipping?data.mailInRequest.software:data.mobileSoftwareRequest
   assert.equal(software.service,'diagnostics')
   assert.equal(software.ownership,true)
   assert.equal(software.consent,true)
   assert.match(software.method,shipping?/Mail-in/:/Emporia/)
   assert.equal(Boolean(data.mailInRequest),shipping)
   assert.equal(Boolean(data.mobileSoftwareRequest),!shipping)
   assert.equal(intakes.length,before+1)
   log(width,"PASS Android diagnostics with explicit ownership and consent",shipping?"mail-in":"local")
 }

 await go('/repair-partners')
 const partner=find('#volume')
 await fill(partner,{...contact,shop:"Example Shop",location:"Emporia, KS",phone:"6205550101"})
 for(const name of ['interest','volume'])await choose(partner,name,{index:1})
 await field(partner,'confirmed').check()
 const application=await send(partner,/Partner application received/i)
 assert.equal(application.partnerApplication.shop,"Example Shop")
 assert.equal(application.partnerApplication.confirmed,true)
 assert.ok(!application.mailInRequest)
 log(width,"PASS partner inquiry isolated from device tickets")

 await go('/mail-in-repair?repair=board-repair&sender=shop')
 await field(mail,'shop').waitFor()
 assert.equal(await field(mail,'repairService').inputValue(),'Board Repair')
 await fill(mail,{...contact,...address,email:'demo@invalid',shop:'Example Shop',reference:'TEST-0000',model:'Sample board',symptoms:'Connector came loose on the board.'})
 await choose(mail,'battery','No battery in the item')
 await field(mail,'confirmed').check()
 const before=intakes.length
 await submit(mail)
 await mail.locator('#mail-email-error,#email[aria-invalid=true],#email:invalid').first().waitFor({state:'attached'})
 assert.equal(intakes.length,before)
 await mail.locator('#email:focus').waitFor()
 await field(mail,'email').fill(contact.email)
 assert.equal(await field(mail,'email').inputValue(),contact.email)
 replies.push({status:503,json:{ok:false,error:'Temporary offline fixture. Please try again.'}})
 await submit(mail)
 await mail.getByText(/Temporary offline fixture/).first().waitFor()
 assert.equal(intakes.length,before+1)
 assert.equal(await field(mail,'street').inputValue(),address.street)
 assert.equal(await field(mail,'reference').inputValue(),'TEST-0000')
 const retry=await send(mail,received)
 assert.equal(retry.inquiryId,intakes[before].inquiryId)
 assert.equal(retry.mailInRequest.requestCode,'board-repair')
 assert.equal(retry.mailInRequest.shop,'Example Shop')
 assert.equal(retry.mailInRequest.reference,'TEST-0000')
 assert.equal(retry.receiptRequested,true)
 assert.equal(replies.length,0)
 log(width,"PASS shop mail-in email validation, simulated outage, retry identity and saved details")
}

// Every analytics request is fulfilled locally. Each context starts signed out
// with a fresh storage partition. No real intake, sign-in or provider request.
const eventEndpoint=website+'/api/repair-events'
const marketing='/?utm_source=youtube_shorts&utm_campaign=console_test&utm_medium=social'
const estimate='/start-repair?category=console-repair&model=PlayStation%205&issue=hdmi'
const opts=width=>({viewport:{width,height:width<800?844:960},isMobile:width<800,hasTouch:width<800,serviceWorkers:'block'})
function optOut(mode){
 if(mode==='dnt')Object.defineProperty(navigator,'doNotTrack',{configurable:true,get:()=> '1'})
 if(mode==='gpc')Object.defineProperty(navigator,'globalPrivacyControl',{configurable:true,get:()=>true})
 if(mode==='storage' && location.hostname==='www.pixelnation.co')localStorage.setItem('pn-measurement-off','1')
}
async function analyticsCheck(browser,width,mode='campaign'){
 const optedOut=mode!=='campaign'
 const ctx=await browser.newContext({...opts(width),...(mode==='dnt'?{extraHTTPHeaders:{DNT:'1'}}:{})})
 try{
   const events=[],requests=[],errors=[],unexpected=[]
   if(optedOut)await ctx.addInitScript(optOut,mode)
   else await ctx.addCookies([{name:'pn_measurement_fixture',value:'private',url:website+'/',secure:true}])
   await ctx.route('**/*',async route=>{
     const req=route.request(), url=new URL(req.url())
     if(url.pathname==='/api/repair-events'){
       const headers=await req.allHeaders()
       if(req.method()!=='POST'||req.url()!==eventEndpoint)unexpected.push("unexpected event route")
       if(headers.referer!==website+'/'||headers.origin!==website)unexpected.push('event origin or referrer')
       if(headers.cookie)unexpected.push('cookie sent with event')
       try{events.push({body:JSON.parse(req.postData()||'')})}
       catch{unexpected.push("invalid event json")}
       return route.fulfill({status:204,body:''})
     }
     if(req.method()==='POST'&&req.url()===website+'/api/contact'){
       requests.push(req.postDataJSON())
       return route.fulfill({json:{ok:true,reference:'PN-SAMPLE'}})
     }
     if(!['GET','HEAD'].includes(req.method())||![website,repair].includes(url.origin)){
       if(req.method()==='POST')unexpected.push('non-allowlisted POST')
       return route.abort()
     }
     return route.continue()
   })
   const page=await ctx.newPage()
   page.setDefaultTimeout(18000)
   page.on('pageerror',err=>errors.push(err.message.slice(0,120)))
   async function load(url){
     const response=await page.goto(url,{waitUntil:'load'})
     assert.equal(response.status(),200)
     await page.evaluate(()=>document.fonts.ready.then(()=>null))
   }
   async function activate(locator){
     await locator.waitFor()
     await locator.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
     if(width<800)await locator.tap()
     else await locator.click()
   }
   const occurred=event=>events.some(item=>item.body?.event===event)
   async function expectEvent(event){
     for(let i=0;i<80&&!occurred(event);i++)await page.waitForTimeout(100)
     assert.ok(occurred(event),width+'px missing '+event+' event')
   }
   if(mode==='storage'){
     await load(website+'/privacy-policy#repair-privacy')
     const choice=page.locator('#repair-privacy')
     await activate(choice.getByRole('button',{name:/Turn on repair analytics/i}))
     assert.equal(await page.evaluate(()=>localStorage.getItem('pn-measurement-off')),null)
     await activate(choice.getByRole('button',{name:/Turn off repair analytics/i}))
     assert.equal(await page.evaluate(()=>localStorage.getItem('pn-measurement-off')),'1')
     assert.equal(events.length,0)
     log(width,'PASS browser privacy choice persists and sends no event from the policy page')
   }
   if(!optedOut){
     await load(repair+'/reports/pixelnation')
     await page.waitForURL(url=>url.origin===repair && /^\/(login|sign-in)(\/|$)/.test(url.pathname))
     await page.locator('input[type=email],input[type=password],input[name=email]').filter({visible:true}).first().waitFor()
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+3),true)
     assert.equal(events.length,0)
     log(width,'PASS signed-out RepairForge conversion report redirects to sign-in')
     await load(website+marketing)
     await page.locator('#hero-heading').waitFor()
     await expectEvent('visit')
     await activate(page.locator('main').getByRole('link',{name:/^Start Local Repair/i}).first())
     await page.waitForURL(website+'/start-repair',{waitUntil:'load'})
     await expectEvent('local_click')
     await page.locator('main a[href="/start-repair?category=console-repair"]').first().waitFor()
   }
   // A full page transition must retain attribution in this tab only.
   await load(website+estimate+(optedOut?'&'+marketing.split('?')[1]:''))
   const form=page.locator('main form').filter({has:page.locator('#contact-intake')})
   await form.waitFor()
   const notes=form.locator('#contact-description')
   await notes.fill('Fixture connector damage. Test only.')
   await form.locator('#contact-name').fill('Fixture Customer')
   await form.locator('#contact-email').fill('fixture@example.invalid')
   await form.locator('#contact-email').blur()
   if(!optedOut)await expectEvent('start')
   await activate(form.locator('button[type=submit]'))
   await page.locator('main').getByText(/PN-SAMPLE/).first().waitFor()
   assert.equal(requests.length,1)
   assert.match(requests[0].inquiryId,/^[0-9a-f-]{36}$/i)
   assert.equal(requests[0].email,'fixture@example.invalid')
   await page.waitForTimeout(350)
   assert.deepEqual(unexpected,[])
   assert.deepEqual(errors,[])
   if(optedOut){
     assert.equal(events.length,0)
     assert.ok(requests[0].attribution==null)
     log(width,'PASS',mode,'opt-out suppresses all events and repair attribution, submission still works')
     return
   }
   const visit=events.find(item=>item.body.event==='visit').body.visit
   assert.match(visit,/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
   const expected={visit,source:'YouTube Shorts',campaign:'console_test',entry:'Home',device:width<800?'Phone':'Desktop'}
   for(const {body} of events){
     assert.ok(['visit','local_click','start'].includes(body.event),'Unexpected analytics event')
     assert.deepEqual(body,{...expected,event:body.event})
   }
   assert.equal(events.filter(item=>item.body.event==='visit').length,1)
   assert.equal(events.filter(item=>item.body.event==='local_click').length,1)
   assert.deepEqual(requests[0].attribution,expected)
   assert.equal(JSON.stringify(events.map(r=>r.body)).includes(requests[0].inquiryId),false)
   assert.equal(page.url().includes(visit),false)
   log(width,'PASS YouTube Shorts visit, repair CTA, form start and first-touch attribution on intercepted intake')
   log(width,'PASS events exclude personal data, form text, URLs and inquiry IDs, with origin-only referrer and no cookies')
 }finally{await ctx.close()}
}

async function run(){
 const browser=await chromium.launch({headless:true,channel:'chrome'})
 try{
 for(const mode of ['campaign','dnt','storage','gpc']){
   await Promise.all([320,1440].map(width=>analyticsCheck(browser,width,mode)))
 }
 async function checkWidth(width){
   const ctx=await browser.newContext({viewport:{width,height:width>800?960:844},isMobile:width<800,hasTouch:width<800,serviceWorkers:'block'})
   await ctx.addInitScript(optOut,'storage')
   const page=await ctx.newPage()
   page.setDefaultTimeout(18000)
   const jsErrors=[], intakes=[], lookups=[], replies=[]
   const simulatedNumber="RF-000000"
   let documents=0
   const fixture=Buffer.from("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","base64")
   page.on('pageerror',e=>jsErrors.push(e.message.substring(0,120)))
   // No outbound mutation of any kind from the browser.
   await ctx.route('**/*',async route=>{
     const req=route.request()
     if(new URL(req.url()).pathname==='/api/repair-events')return route.fulfill({status:204,body:''})
     if(req.method()==='POST' && req.url()===website+'/api/repair-status') {
       lookups.push(req.postDataJSON())
       return route.fulfill({json:{status:'Waiting on Parts',model:'PlayStation 5'}})
     }
     if (req.method()==='POST' && req.url()===website+'/api/contact') {
        const payload=req.postDataJSON()
        intakes.push(payload)
        if(replies.length)return route.fulfill(replies.shift())
        return route.fulfill({json:{ok:true,...(payload.mailInRequest?{mail:{number:simulatedNumber,token}}:{}),reference:"PN-SAMPLE"}})
     }
     if (req.method()==='POST' && req.url()===website+'/api/mail-document') {
        assert.equal(req.postDataJSON().token,token)
        documents++
        return route.fulfill({body:fixture,contentType:"application/pdf"})
     }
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
     await page.locator(target).filter({visible:true}).first().waitFor()
     const info=await page.evaluate(sel=>{
       const w=document.documentElement.clientWidth
       const bad=Array.from(document.querySelectorAll(sel)).filter(n=>{
         const r=n.getBoundingClientRect()
         return r.width>0 && (r.left < -3 || r.right > w+3)
       }).map(n=>n.name||n.id||n.tagName)
       const delta=document.documentElement.scrollWidth-w
       const wide=delta<=3?[]:[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>w+3).slice(0,6).map(el=>[el.tagName,el.id,el.className?.toString().slice(0,32),Math.round(el.getBoundingClientRect().right)])
       return {width:w,delta,bad,ready:document.readyState,margin:getComputedStyle(document.body).margin,wide}
     },target)
     if(info.delta>3||info.bad.length)log('layout details',JSON.stringify(info))
     assert.ok(info.delta<=3&&!info.bad.length,JSON.stringify(info))
   }
   await homepage({page,width,go,layout,lookups})
   assert.equal(intakes.length,0)
   assert.equal(jsErrors.length,0,JSON.stringify(jsErrors))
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
   for(const [name,value] of Object.entries({street:'123 Example St',state:'KS',zip:'66801',symptoms:'HDMI port is loose.',name:'Example Only',email:'demo@example.invalid'})){
     await form.locator('[name='+name+']').fill(value)
   }
   await form.locator('#battery').selectOption("No battery in the item")
   await form.locator('[name=confirmed]').check()
   await form.locator('[type=submit]').click()
   await page.getByRole('button',{name:'Print repair form'}).waitFor()
   assert.equal(intakes.length,1)
   assert.equal(intakes[0].mailInRequest.selectionIssue,'hdmi')
   assert.equal(intakes[0].mailInRequest.model,'PlayStation 5')
   assert.equal(intakes[0].mailInRequest.city,'Sample City')
   assert.equal(intakes[0].receiptRequested,true)
   assert.equal(await page.getByText(/Open private repair (?:timeline|portal)/).getAttribute('href'),repair+'/portal/'+token)
   await page.getByRole('button',{name:'Copy private link'}).waitFor()
   assert.equal(page.url().includes(token),false)
   await page.getByText(/Wait for our shipping instructions before sending your device/).waitFor()
   await page.getByText(/After shipping approval, put the latest packing slip inside the box/).waitFor()
   await page.getByText(/No printer.+RF-000000/).waitFor()
   await layout('main button')
   const waiting=page.waitForEvent('download')
   await page.getByRole('button',{name:'Download PDF'}).click()
   const pdf=await waiting
   assert.equal(pdf.suggestedFilename(),simulatedNumber+'-repair-form.pdf')
   assert.ok(require('node:fs').readFileSync(await pdf.path()).equals(fixture))
   assert.equal(documents,1)
   assert.equal(intakes.length,1)
   const pending=page.waitForResponse(r=>r.url()===website+'/api/mail-document' && r.request().method()==='POST')
   await page.getByRole('button',{name:'Print repair form'}).click()
   const inline=await pending
   assert.equal(inline.request().postDataJSON().inline,true)
   assert.equal(inline.status(),200)
   await page.getByRole('button',{name:'Print repair form', disabled:false}).waitFor()
   assert.equal(await page.getByText(/couldn.t load the form/).count(),0)
   assert.equal(documents,2)
   assert.equal(intakes.length,1)
   log(width,"PASS deployed UI, wait for approval, no-printer alternative, synthetic intake, exact mock download and inline print request")
   await go('/contact?repair=ps5-hdmi-repair&intake=mail-in')
   await page.waitForURL(/mail-in-repair/)
   await layout('input[name=street],#battery,#symptoms,#zip')
   assert.equal(await form.locator('#model').inputValue(),'PlayStation 5')
   assert.equal(await form.locator('#repairService').inputValue(),'Console Repair')
   assert.ok((await page.locator('body').innerText()).includes('reprint your form'))
   assert.ok(await page.locator('#track-mail-in input[name=link]').isVisible())
   if(width<768){
     const card=page.locator('#mail-in-request')
     // A legacy redirect can still be animating its fragment or changing
     // typefaces when the new form first mounts. Check the final position.
     await page.waitForLoadState('load')
     await page.evaluate(()=>document.fonts.ready.then(()=>null))
     await page.waitForFunction(()=>{
       const rect=document.querySelector('#mail-in-request').getBoundingClientRect()
       window.still=window.prevTop===rect.top?(window.still||0)+1:0
       window.prevTop=rect.top
       return window.still>=9
     })
     log(width,'initial legacy position',await card.evaluate(el=>[el.getBoundingClientRect().top,document.querySelector('header.pn-header').getBoundingClientRect().bottom,location.hash]))
     await card.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}))
     await page.locator('.repair-actions[hidden]').waitFor({state:'attached'})
     assert.equal(await page.locator('.repair-actions').isVisible(),false)
     await page.waitForFunction(()=>{
       const form=document.getElementById('mail-in-request').getBoundingClientRect()
       return form.top>=document.querySelector('header.pn-header').getBoundingClientRect().bottom-1 && form.top<innerHeight/2
     }).catch(async error=>{
       log(width,'anchor diagnostic',await card.evaluate(el=>[el.getBoundingClientRect().top,document.querySelector('header.pn-header').getBoundingClientRect().bottom,getComputedStyle(el).scrollMarginTop,scrollY,innerHeight]))
       throw error
     })
     log(width,'PASS request anchor below header and mobile shortcuts hidden during booking')
   }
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
   if([390,1440].includes(width)){
     await go('/3d-printing')
     const printHeader=page.getByRole('banner').first()
     await page.locator('#quote').first().waitFor({state:'attached'})
     await printHeader.locator('a[href="/3d-printing/track"]:visible').first().waitFor()
     await layout('header .ml-auto a,header button')
     await go('/3d-printing/track')
     const startPrint=page.locator('a[href="/3d-printing#quote"]:visible').first()
     await startPrint.waitFor()
     log(width,'PASS print start and order tracking actions')
   }
   if(width===320 || width===1440){
     await bookingPaths({page,width,go,layout,intakes,replies})
     assert.equal(jsErrors.length,0,JSON.stringify(jsErrors))
   }
   await go(repair+'/tickets/mail-in')
   await page.waitForURL(/\/(login|sign-in)/)
   await layout('input[type=email],input[type=password],input[name=email]')
   assert.equal(jsErrors.length,0,JSON.stringify(jsErrors))
   await go(repair+'/portal/'+token)
   await page.getByText('Invalid or expired portal link.',{exact:true}).waitFor()
   assert.equal(await page.locator('form[action="/api/mail/document"]').count(),0)
   assert.equal(jsErrors.length,0,JSON.stringify(jsErrors))
   log(width,"PASS protected RepairForge queue, invalid portal and zero uncaught JS errors")
   await ctx.close()
 }
 // Isolate each viewport in its own browser context and cap concurrency.
 for(const pair of [[390,412,1024],[320,1440,768]])await Promise.all(pair.map(checkWidth))
 const legacy=await fetch(website+'/track-repair',{redirect:'manual'})
 const intake=await fetch(website+'/api/repair-events',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json','Origin':website},body:JSON.stringify({event:'confirmed'})})
 assert.equal(intake.status,400)
 assert.match(intake.headers.get('cache-control')||'',/no-store/)
 log('PASS public measurement endpoint rejects conversion declarations')
 assert.ok([301,302,307,308].includes(legacy.status))
 assert.equal(new URL(legacy.headers.get('location'),website).href,website+'/#track-repair')
 log('PASS legacy tracking redirects to the tracker',legacy.status)
 const scan=await fetch(repair+'/api/mail/scan?number=RF-000000',{redirect:'manual'})
 assert.ok([303,307,302,401,403,404].includes(scan.status), 'signed-out scanner response '+scan.status)
 log('PASS signed-out scanner denied', scan.status)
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
